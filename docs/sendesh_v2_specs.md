# Code Yatra system APIs

## Guest availability

Public, read-only `GET /play/check/?nonce=0123456789abcdef0123456789abcdef` accepts exactly one fresh 32-character lowercase hexadecimal challenge. No account, cookies or body required. Success returns 204 with an empty body, matching `X-Play-Nonce` and `Cache-Control: no-store`. The nonce binds a response to a request and grants no server privileges.

Invalid input returns 400, unsupported methods 405 and excess traffic 429. Local limits per address per minute per worker are 120 checks and 60 episode page views. Use a shared limiter before scaling out.

Reject redirects, mismatches, timeouts (4 seconds) and any other status. Pause on failure or expiry (15 seconds from request start). Require manual Retry then Resume after interruption. No automatic action replay.

## Render readiness

Public read-only `GET /health/` accepts no required parameters, credentials or body. Success returns 200 and plain text `ok`. Other methods return 405. This cheap, uncached probe is safe to repeat, has no state and does not authorize play. Render should treat a timeout or a server error as a failed check.
