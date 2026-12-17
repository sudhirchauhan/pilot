# API Conventions (Compact)

- APIs exist for integrations/system events, not for internal UI-by-default flows.
- Use standard HTTP verbs and status codes.
- Require auth on protected endpoints; apply rate limits on public endpoints.
- Use DRF-native response and validation error formats.
- Keep pagination/filter/sort consistent across list endpoints.
- Use ISO-8601 UTC timestamps.
- Keep idempotency support on mutating integration endpoints when relevant.
- Update `docs/sendesh_v2_specs.md` for every API contract change.
