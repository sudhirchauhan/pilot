"""Request diagnostics and browser policy."""
import json
import logging
import time
import uuid


def request_context(get_response):
    """Log route names only, excluding guest input and confirmation challenges."""
    def handle(request):
        """Correlate responses with timing and status."""
        start = time.monotonic()
        response = get_response(request)
        response["X-Request-ID"] = uuid.uuid4().hex
        response["Content-Security-Policy"] = (
            "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'"
        )
        logging.getLogger("episode").info(json.dumps({
            "request_id": response["X-Request-ID"],
            "route": getattr(request.resolver_match, "url_name", None),
            "status": response.status_code,
            "ms": round((time.monotonic() - start) * 1000, 2),
        }))
        return response
    return handle
