# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and Semantic Versioning.

## [Unreleased]

### Planned
- Strengthen auth and admin-route authorization checks.
- Improve documentation for backend API contracts.
- Add starter tests for critical API routes.

### Changed
- Repository reorganized for cleaner open-source structure.
- Root documentation streamlined and moved under `docs/`.

### Added
- OSS governance files (`LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `SUPPORT.md`, `ROADMAP.md`, `CITATION.cff`).
- GitHub issue templates, PR template, and CI workflow skeleton.

## [0.1.0] - 2026-03-27

### Added
- Initial public repository release for DermaAI skin disease analysis platform.
- Next.js frontend with scan/upload dashboard and history/profile flows.
- Flask backend with prediction, logs, and health endpoints.
- MongoDB-backed storage for users and scan logs.
- Project documentation and setup guides.

### Notes
- Current inference pipeline uses Gemini-assisted condition extraction in backend.
- This release does not publish validated clinical performance claims.
