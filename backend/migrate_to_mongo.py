import os
import json
import datetime
import logging
from pathlib import Path

from pymongo import MongoClient
try:
    from .config import get_settings
except ImportError:
    from config import get_settings

logger = logging.getLogger("dermaai.backend.migration")
if not logger.handlers:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )

settings = get_settings()
JSON_LOGS_PATH = Path(__file__).resolve().parent.parent / "data" / "logs.json"

def migrate():
    """Migrate legacy JSON scan logs into MongoDB scans collection."""
    logger.info("Connecting to MongoDB")
    client = MongoClient(settings.mongodb_uri)
    db = client.get_database()
    scans_col = db["scans"]

    if not JSON_LOGS_PATH.is_file():
        logger.info("No JSON logs found at %s", JSON_LOGS_PATH)
        return

    with JSON_LOGS_PATH.open("r", encoding="utf-8") as f:
        try:
            logs = json.load(f)
        except json.JSONDecodeError:
            logger.error("Error decoding logs file: %s", JSON_LOGS_PATH)
            return

    if not logs:
        logger.info("logs.json is empty.")
        return

    logger.info("Found %d entries. Migrating...", len(logs))
    
    migrated_count = 0
    for entry in logs:
        ts_str = entry.get("timestamp", "")
        if ts_str.endswith("Z"):
            ts_str = ts_str[:-1]
        try:
            ts = datetime.datetime.fromisoformat(ts_str)
        except ValueError:
            ts = datetime.datetime.utcnow()

        doc = {
            "username": entry.get("username", "migrated_user"),
            "condition": entry.get("condition", "Unknown"),
            "confidence": entry.get("confidence", 0.0),
            "description": entry.get("description", ""),
            "timestamp": ts,
            "product_recommendation": "Migrated Data",
            "model_used": entry.get("model_used", "legacy"),
            "in_scope": entry.get("in_scope", True)
        }
        
        if not scans_col.find_one({"timestamp": ts, "condition": doc["condition"]}):
            scans_col.insert_one(doc)
            migrated_count += 1

    logger.info("Successfully migrated %d new entries to MongoDB.", migrated_count)

if __name__ == "__main__":
    migrate()
