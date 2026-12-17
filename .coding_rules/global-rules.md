# Global Rules (Compact)

- Stack: Django server-rendered pages with Datastar partial updates.
- Frontend policy: tiny TypeScript only where strictly needed.
- Security defaults: session auth, CSRF, RBAC, strict input validation.
- SEO is release-critical for all public pages.
- API policy: keep only necessary integration/system APIs.
- Testing gate: backend integration tests + browser E2E tests must pass.
- Observability: structured logs, request IDs, and no sensitive data in logs.
- Documentation is mandatory: add clear comments for non-obvious logic and docstrings for modules, classes, and functions.
- Keep rules short; avoid duplicated guidance across files.
- `docs/` contains API specifications only.
