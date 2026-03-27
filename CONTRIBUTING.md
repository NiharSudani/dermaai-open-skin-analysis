# Contributing to DermaAI

Thanks for your interest in contributing.

This project aims to stay practical, transparent, and maintainable while preserving its core skin-analysis functionality.

## Local Setup

1. Fork the repo and clone your fork.
2. Create env file:
   - `cp env.example .env` (Linux/macOS)
   - `copy env.example .env` (Windows)
3. Install dependencies:
   - `npm install`
   - `pip install -r backend/requirements.txt`
4. Run backend and frontend locally:
   - `python backend/predict_api.py`
   - `npm run dev`
5. Validate key flows:
   - upload image
   - `/api/predict` proxy path
   - backend `/health`

## Opening Issues

Use GitHub issue templates:

- Bug report: reproducible bug with logs and environment details.
- Feature request: problem statement + proposal + alternatives.

Before opening an issue:

- Search existing issues first.
- Include exact reproduction steps.
- Include relevant logs and screenshots.

## Proposing Changes

1. Create a feature branch from `main`.
2. Keep scope focused (one concern per PR).
3. Update docs if behavior or setup changes.
4. Open PR with test steps and rationale.

## Branch Naming Ideas

- `feat/<short-description>`
- `fix/<short-description>`
- `docs/<short-description>`
- `refactor/<short-description>`
- `chore/<short-description>`

Examples:

- `feat/add-health-endpoint-tests`
- `fix/admin-route-auth-check`
- `docs/readme-api-section`

## Commit Message Style

Use concise conventional-style prefixes:

- `feat:`
- `fix:`
- `docs:`
- `refactor:`
- `test:`
- `chore:`

Examples:

- `fix: validate admin token on user delete route`
- `docs: clarify model limitations and evaluation status`

## Pull Request Expectations

Each PR should include:

- Clear title and purpose
- What changed and why
- How to test locally
- Any risks or migration notes
- Linked issue(s), if applicable

PRs may be requested to:

- reduce scope
- add tests/docs
- split large changes into smaller PRs

## Contributor Guidelines

- Do not commit secrets (`.env`, tokens, credentials).
- Do not commit large model artifacts or generated directories.
- Avoid medical or performance claims unless backed by reproducible evidence in repo.
- Preserve existing product identity (Skin Disease AI platform) unless a redesign is explicitly discussed.
