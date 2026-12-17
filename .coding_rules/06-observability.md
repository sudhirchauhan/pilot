# Observability Rules (Compact)

- Use structured logs with request IDs and user context where applicable.
- Keep log levels meaningful and avoid debug noise in production.
- Track p95 latency, error rate, and key DB/query bottlenecks.
- Maintain health checks and monitor uptime for core services.
- Capture actionable error details internally; never expose stack traces to users.
- Treat observability as required for new critical flows, not optional.
