# Code Yatra integration and system APIs

Django pages, Datastar fragments and local game actions are internal interfaces.

For each future external contract, document its purpose, method, path, authorization, validation, request and response examples, status codes, failure behavior, limits and retry semantics.

## Guest connectivity

GET /connection/?nonce=<32 lowercase hex digits> returns 200 application/json with {"nonce":"<same challenge>"} and Cache-Control no-store. Public, read-only, no cookies required. Malformed challenge returns 400, excess traffic 429. Poll every five seconds, timeout after four seconds, expire at fifteen seconds. Fail closed on any mismatch or network error. Explicit retry and resume only.

## Planned speech and dialogue adapters

Session and CSRF protected POST requests require consent. Accept bounded audio or text, locale, scene and a turn ID. Return an approved line ID, caption and optional audio for the same turn. Reject invalid inputs (400), denied consent (403) and excess requests (429). Use authored local responses for provider timeouts or invalid output while connected. Never retry recorded audio automatically. Discard stale turns. No game state writes or provider credentials in responses.
