import base64
import datetime
import logging
from typing import Any

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from pymongo import MongoClient
from twilio.rest import Client

try:
    from .config import get_settings
    from .inference_service import build_prediction, configure_gemini
except ImportError:
    from config import get_settings
    from inference_service import build_prediction, configure_gemini

app = Flask(__name__)
bcrypt = Bcrypt(app)
CORS(app, origins=[
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
])

logger = logging.getLogger("dermaai.backend")
if not logger.handlers:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )

settings = get_settings()
configure_gemini(settings.gemini_api_key)

twilio_client = None
if settings.twilio_account_sid and settings.twilio_auth_token:
    twilio_client = Client(settings.twilio_account_sid, settings.twilio_auth_token)

client = MongoClient(settings.mongodb_uri)
db = client.get_database()
users_col = db["users"]
scans_col = db["scans"]

def setup_admin():
    """Create default admin if it does not exist."""
    if not users_col.find_one({"username": settings.admin_username}):
        hashed_pw = bcrypt.generate_password_hash(settings.admin_password).decode("utf-8")
        users_col.insert_one({
            "username": settings.admin_username,
            "password": hashed_pw,
            "role": "admin",
            "isVerified": True,
            "created_at": datetime.datetime.utcnow(),
        })
        logger.info("Admin user '%s' created.", settings.admin_username)

setup_admin()

def send_verification_otp(to: str, channel: str):
    if not twilio_client or not settings.twilio_verify_service_sid:
        return False
    try:
        twilio_client.verify.v2.services(settings.twilio_verify_service_sid) \
            .verifications \
            .create(to=to, channel=channel)
        return True
    except Exception as e:
        logger.warning("Twilio send error: %s", e)
        return False

def check_verification_otp(to: str, code: str):
    if not twilio_client or not settings.twilio_verify_service_sid:
        return "error"
    try:
        verification_check = twilio_client.verify.v2.services(settings.twilio_verify_service_sid) \
            .verification_checks \
            .create(to=to, code=code)
        return verification_check.status
    except Exception as e:
        logger.warning("Twilio check error: %s", e)
        return "error"

def get_request_payload() -> dict[str, Any]:
    """Safely parse JSON payload without raising on bad JSON."""
    payload = request.get_json(silent=True)
    return payload if isinstance(payload, dict) else {}


def extract_username(payload: dict[str, Any]) -> str:
    username = request.form.get("username") or payload.get("username")
    return username or "guest"


def extract_image_bytes(payload: dict[str, Any]) -> bytes:
    if request.is_json:
        b64 = str(payload.get("image", ""))
        if not b64:
            raise ValueError("Missing image in JSON payload")
        if "," in b64:
            b64 = b64.split(",", 1)[1]
        try:
            return base64.b64decode(b64)
        except Exception as exc:
            raise ValueError("Invalid base64 image payload") from exc

    uploaded_file = request.files.get("file")
    if not uploaded_file:
        raise ValueError("Missing file in multipart payload")

    image_bytes = uploaded_file.read()
    if not image_bytes:
        raise ValueError("Uploaded file is empty")
    return image_bytes


@app.route("/auth/login", methods=["POST"])
def login():
    data = get_request_payload()
    user = users_col.find_one({"username": data.get("username")})
    if user and bcrypt.check_password_hash(user["password"], data.get("password")):
        return jsonify({
            "authenticated": True,
            "username": user["username"],
            "role": user.get("role", "user"),
        })
    return jsonify({"authenticated": False, "error": "Invalid credentials"}), 401

@app.route("/auth/register", methods=["POST"])
def register():
    data = get_request_payload()
    username = data.get("username")
    password = data.get("password")
    contact = data.get("contact")
    
    if not contact:
        return jsonify({"error": "Contact (email or phone) is required"}), 400

    if users_col.find_one({"username": username}):
        return jsonify({"error": "User already exists"}), 400
    
    channel = "email" if "@" in contact else "sms"
    hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
    
    users_col.insert_one({
        "username": username,
        "password": hashed_pw,
        "contact": contact,
        "role": "user",
        "isVerified": True,
        "created_at": datetime.datetime.utcnow(),
    })
    
    return jsonify({
        "success": True, 
        "username": username,
        "contact": contact
    })

@app.route("/auth/verify-otp", methods=["POST"])
def verify_otp():
    data = get_request_payload()
    username = data.get("username")
    otp_code = data.get("otp")
    
    user = users_col.find_one({"username": username})
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    contact = user.get("contact")
    status = check_verification_otp(contact, otp_code)
    
    if status == "approved":
        users_col.update_one({"username": username}, {"$set": {"isVerified": True}})
        return jsonify({"success": True})
    
    return jsonify({"success": False, "error": "Invalid or expired OTP"})

@app.route("/auth/resend-otp", methods=["POST"])
def resend_otp():
    data = get_request_payload()
    username = data.get("username")
    user = users_col.find_one({"username": username})
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    contact = user.get("contact")
    channel = "email" if "@" in contact else "sms"
    otp_sent = send_verification_otp(contact, channel)
    return jsonify({"success": otp_sent})

@app.route("/predict", methods=["POST"])
def predict():
    try:
        payload = get_request_payload()
        username = extract_username(payload)
        image_bytes = extract_image_bytes(payload)
        prediction = build_prediction(image_bytes)
        scan_entry = {
            "username": username,
            "condition": prediction.condition,
            "confidence": prediction.confidence,
            "description": prediction.description,
            "timestamp": datetime.datetime.utcnow(),
            "product_recommendation": prediction.product_recommendation,
            "model_used": prediction.model_used,
            "in_scope": prediction.in_scope,
        }
        scans_col.insert_one(scan_entry)
        scan_entry.pop("_id", None)

        return jsonify({
            **scan_entry,
            "recommendation": (
                f"Product Suggestion: {prediction.product_recommendation}. "
                "Please consult a doctor."
            ),
        })
    except ValueError as exc:
        logger.info("Invalid prediction request: %s", exc)
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        logger.exception("Unhandled /predict error")
        return jsonify({"error": str(exc)}), 500

@app.route("/logs", methods=["GET"])
def get_logs():
    username = request.args.get("username")
    query = {"username": username} if username else {}
    logs = list(scans_col.find(query).sort("timestamp", -1))
    for log_entry in logs:
        log_entry.pop("_id", None)
    
    total_users = len(users_col.distinct("username"))
    today = datetime.datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    scans_today = scans_col.count_documents({"timestamp": {"$gte": today}})

    return jsonify({
        "logs": logs,
        "stats": {
            "total_users": total_users,
            "scans_today": scans_today
        }
    })

@app.route("/health", methods=["GET"])
def health():
    try:
        db_ok = "connected" if client.server_info() else "error"
        return jsonify({"status": "ok", "db": db_ok})
    except Exception:
        logger.exception("Health check failed")
        return jsonify({"status": "error", "db": "error"}), 500

if __name__ == "__main__":
    app.run(host=settings.host, port=settings.port, debug=settings.debug)
