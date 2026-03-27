"""Legacy local inference utility from earlier model experiments.

This script is intentionally separated from the production backend path.
It provides a reproducible local CLI for loading a Keras model, preprocessing
an image, running inference, and visualizing top predictions.
"""

import argparse
import os
from typing import List, Tuple

import matplotlib.pyplot as plt
import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing import image


CLASS_NAMES = [
    "Acne_Rosacea",
    "Alopecia_Hair_Loss",
    "Atopic_Dermatitis",
    "Bacterial_Infections",
    "Benign_Tumors",
    "Bullous_Disease",
    "Cancer_BCC_AK",
    "Contact_Dermatitis",
    "Drug_Eruptions",
    "Eczema",
    "Fungal_Infections",
    "Infestations_Bites",
    "Internal_Systemic",
    "Lupus_Systemic",
    "Melanoma_Nevi",
    "Nail_Diseases",
    "Pigmentation_Disorders",
    "Psoriasis_Lichen",
    "Urticaria",
    "Viral_Infections",
]
DEFAULT_MODEL_PATH = os.environ.get("LEGACY_MODEL_PATH", "artifacts/final_skin_model_20.keras")
TARGET_IMAGE_SIZE = (300, 300)


def load_model(model_path: str) -> tf.keras.Model:
    """Load a Keras model from disk."""
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model file not found: {model_path}")
    return tf.keras.models.load_model(model_path)


def load_and_preprocess_image(img_path: str, target_size: Tuple[int, int]) -> Tuple[np.ndarray, np.ndarray]:
    """Load image and return both PIL array for display and model-ready tensor."""
    if not os.path.exists(img_path):
        raise FileNotFoundError(f"Image file not found: {img_path}")
    img = image.load_img(img_path, target_size=target_size)
    img_array = image.img_to_array(img)
    model_input = np.expand_dims(img_array / 255.0, axis=0)
    return img_array.astype("uint8"), model_input


def run_inference(model: tf.keras.Model, model_input: np.ndarray) -> np.ndarray:
    """Run model inference and return class probabilities for one image."""
    return model.predict(model_input, verbose=0)[0]


def top_k_predictions(predictions: np.ndarray, class_names: List[str], k: int = 3) -> Tuple[List[str], List[float]]:
    """Return top-k labels and confidence percentages."""
    top_indices = predictions.argsort()[-k:][::-1]
    names = [class_names[i] for i in top_indices]
    scores = [float(predictions[i] * 100) for i in top_indices]
    return names, scores


def visualize_prediction(image_array: np.ndarray, top_names: List[str], top_scores: List[float]) -> None:
    """Render input image and top-3 horizontal bar chart."""
    plt.figure(figsize=(12, 5))

    plt.subplot(1, 2, 1)
    plt.imshow(image_array)
    plt.title("Uploaded Skin Lesion")
    plt.axis("off")

    plt.subplot(1, 2, 2)
    colors = ["#ff4b4b", "#ffb347", "#4fb06d"]
    bars = plt.barh(top_names, top_scores, color=colors[: len(top_names)])
    plt.xlabel("Confidence (%)")
    plt.title("Top 3 Diagnostic Possibilities")
    plt.xlim(0, 100)

    for bar in bars:
        width = bar.get_width()
        plt.text(width + 1, bar.get_y() + bar.get_height() / 2, f"{width:.1f}%", va="center")

    plt.tight_layout()
    plt.show()


def diagnose_skin_image(model: tf.keras.Model, img_path: str) -> None:
    """End-to-end legacy inference: preprocess, predict, print, and visualize."""
    display_img, model_input = load_and_preprocess_image(img_path, TARGET_IMAGE_SIZE)
    predictions = run_inference(model, model_input)
    top_names, top_scores = top_k_predictions(predictions, CLASS_NAMES, k=3)

    visualize_prediction(display_img, top_names, top_scores)
    print(f"\nPRIMARY DIAGNOSIS: {top_names[0]} ({top_scores[0]:.2f}%)")
    if top_scores[0] < 50:
        print("WARNING: Low confidence. Please provide a clearer image or consult a specialist.")
    print("-" * 50)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run legacy local skin model inference.")
    parser.add_argument("--image", required=True, help="Path to input image file.")
    parser.add_argument(
        "--model-path",
        default=DEFAULT_MODEL_PATH,
        help=f"Path to .keras model file (default: {DEFAULT_MODEL_PATH})",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    model = load_model(args.model_path)
    diagnose_skin_image(model, args.image)


if __name__ == "__main__":
    main()