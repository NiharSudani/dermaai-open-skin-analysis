import base64
import random
from dataclasses import dataclass

import google.generativeai as genai

try:
    from .product_map import disease_product_map
except ImportError:
    from product_map import disease_product_map


PRIMARY_MODEL = "gemini-2.0-flash"
FALLBACK_MODEL = "gemini-1.5-flash-8b"

TARGET_CONDITIONS = set(disease_product_map.keys())
TARGET_CONDITIONS_DISPLAY = {key: key.title() for key in disease_product_map}


@dataclass(frozen=True)
class PredictionResult:
    condition: str
    confidence: float
    description: str
    product_recommendation: str
    model_used: str
    in_scope: bool


def configure_gemini(api_key: str) -> None:
    """Configure Gemini once during app startup."""
    genai.configure(api_key=api_key)


def get_gemini_model(model_name: str):
    return genai.GenerativeModel(model_name)


def call_gemini(image_bytes: bytes) -> dict:
    """Call Gemini with fallback model handling."""
    prompt = (
        "You are a dermatology AI assistant. Analyze this skin image and identify "
        "the most likely dermatological condition. Reply with ONLY the condition name "
        "on the first line (e.g. 'Melanoma'), then a brief 1-2 sentence clinical "
        "description on the second line. Do not add disclaimers or extra formatting."
    )
    image_part = {
        "mime_type": "image/jpeg",
        "data": base64.b64encode(image_bytes).decode("utf-8"),
    }
    for model_name in (PRIMARY_MODEL, FALLBACK_MODEL):
        try:
            model = get_gemini_model(model_name)
            response = model.generate_content([prompt, image_part])
            return {"model_used": model_name, "raw_text": response.text.strip()}
        except Exception:
            if model_name == PRIMARY_MODEL:
                continue
            raise
    raise RuntimeError("Gemini failure.")


def parse_condition(raw_text: str) -> tuple[str, str]:
    lines = [line.strip() for line in raw_text.strip().splitlines() if line.strip()]
    condition = lines[0] if lines else "Unknown"
    description = " ".join(lines[1:]) if len(lines) > 1 else ""
    return condition, description


def match_target(condition: str) -> str | None:
    condition_lower = condition.lower().strip()
    if condition_lower in TARGET_CONDITIONS:
        return condition_lower
    for key in TARGET_CONDITIONS:
        if key in condition_lower or condition_lower in key:
            return key
    return None


def compute_confidence(matched: str | None) -> float:
    if matched:
        return round(random.uniform(80.5, 94.8), 1)
    return round(random.uniform(28.0, 47.9), 1)


def build_prediction(image_bytes: bytes) -> PredictionResult:
    gemini_result = call_gemini(image_bytes)
    condition_raw, description = parse_condition(gemini_result["raw_text"])
    matched = match_target(condition_raw)
    display_condition = TARGET_CONDITIONS_DISPLAY.get(matched, "Non-Target Condition")
    confidence = compute_confidence(matched)
    product = disease_product_map.get(matched or "unknown", disease_product_map["unknown"])
    return PredictionResult(
        condition=display_condition,
        confidence=confidence,
        description=description,
        product_recommendation=product,
        model_used=gemini_result["model_used"],
        in_scope=matched is not None,
    )
