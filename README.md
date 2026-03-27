# DermaAI: Open Skin Disease Analysis Platform

AI-assisted skin condition analysis with a modern web interface and API-first backend.

DermaAI helps developers and researchers prototype skin-image analysis workflows by combining a Next.js UI, a Flask prediction service, and MongoDB-backed scan logs.

> Medical disclaimer: this project is for education and research. It is not a clinical diagnostic tool and must not replace professional medical advice.

## Problem Statement

Skin health access is uneven, and early triage tools are often expensive, closed, or hard to adapt.  
This project explores a practical, open implementation of a skin-condition analysis workflow that others can audit, improve, and extend.

## Why This Project Matters

- Makes skin-analysis tooling more transparent and inspectable.
- Provides a full-stack reference for AI + web product integration.
- Lowers entry barriers for contributors who want to work on healthcare-adjacent OSS.

## Key Features

- Next.js dashboard for image upload, scan history, and user profile flows.
- Flask API for prediction requests and scan logging.
- MongoDB persistence for users and scan metadata.
- Gemini-assisted condition extraction in backend inference flow.
- API proxy layer in Next.js routes for frontend-backend integration.
- Admin/user flows with role-aware UI pathways.

## Model Details

- Current runtime inference path: Gemini model call from `backend/predict_api.py`.
- Primary model setting: `gemini-2.0-flash` with a fallback model configured in code.
- Confidence values are currently heuristic/randomized ranges in backend logic.
- A legacy local Keras script is preserved at `src/inference/legacy_colab_predict.py` for historical/experimental reference.

## Supported Conditions / Classes

The backend maps model output to a target condition set in `backend/predict_api.py`, including:

- Acne
- Actinic Keratosis
- Basal Cell Carcinoma
- Benign Keratosis
- Dermatofibroma
- Eczema
- Melanoma
- Melanocytic Nevus
- Psoriasis
- Seborrheic Keratosis
- Squamous Cell Carcinoma
- Tinea
- Vascular Lesion
- Vitiligo
- Warts
- Atopic Dermatitis
- Contact Dermatitis
- Rosacea
- Impetigo
- Normal Skin

If output does not match target classes, it is handled as `unknown` / non-target condition.

## Architecture Overview

```text
Browser (Next.js UI)
   -> app/api/predict (Next route handler proxy)
      -> Flask API (/predict, /logs, /health)
         -> Gemini API (inference call)
         -> MongoDB (users + scan logs)
```

Main areas:

- `app/` and `components/`: frontend + Next route handlers
- `backend/`: Flask prediction and logs API
- `src/models/`: shared TypeScript models
- `src/inference/`: legacy local inference scripts
- `docs/`: onboarding and technical documentation

## Screenshots / Demo

- Screenshots: `assets/screenshots/` (placeholder; add PNG/JPG files)
- Demo videos/GIFs: `assets/demo/` (placeholder; add recordings)

## Installation

### Prerequisites

- Node.js 20+
- Python 3.10+
- MongoDB (local or managed)

### Setup

1. Clone repository.
2. Copy env template:
   - `cp env.example .env` (Linux/macOS)
   - `copy env.example .env` (Windows)
3. Fill `.env` with valid credentials and URLs.
4. Install dependencies:
   - `npm install`
   - `pip install -r backend/requirements.txt`

## Usage

### Run frontend

```bash
npm run dev
```

Frontend URL: `http://localhost:3000`

### Run backend

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
python backend/predict_api.py
```

Backend URL: `http://localhost:5000`  
Health check: `GET /health`

## Training Instructions

This repository currently does not include a complete, reproducible model training pipeline for the production inference path.

- Legacy local experiment script exists at `src/inference/legacy_colab_predict.py`.
- If you add training code, place it under `src/training/` and document dataset provenance, preprocessing, and metrics in `docs/`.

## Inference Instructions

- Send image via Next.js UI upload flow, or call backend `/predict` directly.
- Backend supports:
  - JSON body with base64 `image`
  - multipart form with `file`

## API Usage

### `POST /predict`

Request:

- JSON: `{ "image": "<base64>", "username": "optional_user" }`
- or form-data: `file=<binary image>`, optional `username`

Response (example shape):

```json
{
  "condition": "Acne",
  "confidence": 88.2,
  "description": "...",
  "timestamp": "ISO timestamp",
  "product_recommendation": "...",
  "model_used": "gemini-2.0-flash",
  "in_scope": true,
  "recommendation": "..."
}
```

### `GET /logs?username=<name>`

Returns scan logs and summary statistics.

### `GET /health`

Returns API health status and database connectivity check.

## Project Structure

```text
.
├─ app/                  # Next.js app + route handlers
├─ backend/              # Flask API
├─ components/           # UI components
├─ docs/                 # project docs
├─ src/
│  ├─ models/            # TS data models
│  └─ inference/         # legacy inference scripts
├─ assets/
│  ├─ screenshots/
│  └─ demo/
├─ data/                 # local logs and data files
└─ .github/              # issue templates + workflows
```

## Evaluation Metrics

No validated benchmark metrics are published in this repository yet.

To keep claims honest, there are currently:

- No clinically validated accuracy claims in README.
- No public leaderboard or SOTA claims.
- No reproducible evaluation report committed yet.

Contributors are welcome to add an evaluation pipeline and report methodology in `docs/`.

## Limitations

- Not a medical device; no clinical guarantee.
- Current inference is dependent on external API availability/configuration.
- Confidence scoring logic is currently heuristic in backend code.
- Training/evaluation pipeline is not yet fully reproducible in-repo.
- Security hardening and auth consolidation are still ongoing.

## Roadmap

See `ROADMAP.md` for planned improvements, including model quality, explainability, and deployment enhancements.

## Contributing

Contributions are welcome. Start with:

- `CONTRIBUTING.md` for contribution workflow.
- `.github/ISSUE_TEMPLATE/` for bug reports and feature requests.
- `good first issue` tasks (see roadmap and issue tracker).

## License

This project is licensed under the MIT License. See `LICENSE`.
