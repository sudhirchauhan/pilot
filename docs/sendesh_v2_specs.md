# Code Yatra integration and system APIs

Django pages, Datastar fragments and local game actions are internal interfaces.

For each future external contract, document its purpose, method, path, authorization, validation, request and response examples, status codes, failure behavior, limits and retry semantics.

## Guest connectivity

GET /connection/?nonce=<32 lowercase hex digits> returns 200 application/json with {"nonce":"<same challenge>"} and Cache-Control no-store. Public, read-only, no cookies required. Malformed challenge returns 400, excess traffic 429. Poll every five seconds, timeout after four seconds, expire at fifteen seconds. Fail closed on any mismatch or network error. Explicit retry and resume only.

## Prototype dialogue

POST /turn/ accepts multipart guest requests under CSRF protection with X-Voice-Consent set to yes. The operator must enable the adapter. The browser discards superseded turns and cancels on close. The per-worker limit is twelve calls per minute per source address.

- Send locale en or hi, scene Jayanta, Malati, Dhananjaya or Rama and one input.
- Text turns also send an authored activity key and milestone key. For example a completed flower bed can send activity=bloom and milestone=one. These optional labels only guide intent classification. The server rejects unknown labels with 400 before calling the provider. Omitted values default to guard and progress for legacy clients. The client independently selects a caption from local state.
- An audio/webm clip up to 480000 bytes returns 200 with {"draft":"Where are the flowers?"}. Review and submit separately. Never automatically retry a clip.
- Text up to 240 characters returns 200 with {"intent":"help"}. Other accepted responses are welcome, progress and fallback. Only local authored strings are displayed and voiced.
- Invalid inputs return 400, disabled access or missing consent or CSRF returns 403, oversized requests return 413 and throttling returns 429. On 503, timeout or unknown output use authored responses. Connectivity checks independently determine play eligibility.

This development endpoint does not authenticate a guardian. Before public use require verified permission, server session policy, shared rate limits, ingress size caps and provider retention review.
