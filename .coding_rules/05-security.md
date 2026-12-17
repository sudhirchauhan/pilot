# Security Rules (Compact)

- Use Django session auth and enforce CSRF protection on mutating requests.
- Enforce RBAC checks in views/services for protected actions.
- Validate and sanitize all user input, including MJML/HTML content.
- Keep secrets in environment variables only; create samples for git commits; never hardcode credentials.
- Apply rate limits on public forms and exposed endpoints.
- Set secure headers (CSP, X-Frame-Options, content-type sniffing protection).
- Never log passwords, tokens, or sensitive personal data.
