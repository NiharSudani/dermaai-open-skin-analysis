# Roadmap

This roadmap reflects practical, maintainable goals for improving DermaAI while preserving its core product direction.

## Short Term (0.x)

- Harden authentication/authorization flows and remove insecure defaults.
- Expand automated tests for critical API paths (`/predict`, `/logs`, admin routes).
- Improve backend configuration and secret validation.
- Add architecture diagrams and API contract docs.

## Model Quality and Evaluation

- Build a reproducible evaluation workflow with documented methodology.
- Track per-class performance reports where data allows.
- Introduce confidence calibration improvements over heuristic ranges.
- Add optional baseline local-model benchmarking scripts.

## Explainability

- Add explainability support for local-model workflows.
- Prototype Grad-CAM visualizations for image reasoning transparency.
- Document explainability limitations and responsible interpretation.

## Product and Deployment

- Improve web deployment profiles (dev/staging/prod configuration).
- Add production-grade logging/observability guidance.
- Add optional containerized setup for reproducible deployment.

## Mobile Support

- Improve responsive UX and touch-first interaction quality.
- Explore lightweight mobile client integration path (web-first).

## Clinical Workflow Extensions (Non-diagnostic)

- Add optional doctor-review workflow hooks for flagged/low-confidence scans.
- Introduce report export format designed for human review, not diagnosis.

## Data and Scope Expansion

- Expand disease/class mapping coverage with better taxonomy organization.
- Add dataset expansion documentation and provenance standards.
- Add multilingual reporting/output support in UI/API responses.

## Community and OSS

- Label and maintain `good first issue` tasks.
- Publish contributor onboarding examples and architecture walkthroughs.
- Improve release notes quality and version discipline.
