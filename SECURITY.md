# Security Policy

## Supported Versions

Security fixes are currently applied to the latest state of the default branch.

| Version | Supported |
| ------- | --------- |
| 0.1.x   | Yes       |
| < 0.1   | No        |

## Reporting a Vulnerability

Please do **not** open public GitHub issues for security vulnerabilities.

Send a private report to:

- `security@placeholder.local` (replace with your real security contact)

Include:

- Affected component/file/endpoint
- Reproduction steps or proof of concept
- Impact assessment (confidentiality/integrity/availability)
- Suggested mitigation (if available)

## What Not to Post Publicly

Do not publish:

- API keys, access tokens, Twilio credentials, or MongoDB connection strings
- Unpatched exploit details before maintainers acknowledge and triage
- User data samples that contain sensitive or identifying information

## Response Timeline (Target)

- Acknowledgment: within 72 hours
- Initial triage: within 7 days
- Fix + disclosure coordination: based on severity and complexity

## Security Practices for Contributors

- Never commit `.env` or any real credentials.
- Use `env.example` placeholders only.
- Keep dependencies updated and avoid unnecessary privileges.
- For auth/admin route changes, include explicit threat considerations in PR notes.

## Scope Notes for This Project

Priority areas for coordinated disclosure:

- Authentication and authorization logic in `app/api/*` and `backend/*`
- Secret handling in environment and startup scripts
- Prediction/logging endpoints handling user-uploaded images
