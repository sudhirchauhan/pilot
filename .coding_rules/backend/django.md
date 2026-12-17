# Django Rules (Compact)

- Use app-level vertical slices under `backend/apps/`.
- Keep views thin; put domain logic in services/selectors.
- Use Django templates for pages and Datastar for partial updates.
- Keep TypeScript optional and minimal for interaction-heavy UI pieces.
- Use forms/serializers for strict validation and safe error handling.
- Enforce auth, CSRF, and RBAC on protected actions.
- Use DRF endpoints only where integration/system APIs are needed.
- Keep migrations reversible and safe for production rollout.
- Add integration tests and browser E2E tests for critical flows.
- Require Python docstrings on modules, classes, and functions; add comments to explain intent in non-obvious code paths.
