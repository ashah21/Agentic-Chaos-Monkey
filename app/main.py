"""Demo workload used as the controlled target for chaos experiments."""

from fastapi import FastAPI, Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest

app = FastAPI(
    title="Agentic Chaos Monkey Demo App",
    version="0.1.0",
)

REQUEST_COUNT = Counter(
    "demo_app_requests_total",
    "Number of requests handled by the demo application.",
    ["path"],
)


@app.get("/")
def root() -> dict[str, str]:
    """Return a small response suitable for manual demo checks."""
    REQUEST_COUNT.labels(path="/").inc()
    return {"service": "chaos-demo-app", "status": "ok"}


@app.get("/health")
def health() -> dict[str, str]:
    """Kubernetes readiness/liveness target for the healthy application."""
    REQUEST_COUNT.labels(path="/health").inc()
    return {"status": "healthy"}


@app.get("/metrics", include_in_schema=False)
def metrics() -> Response:
    """Expose Prometheus-compatible application metrics."""
    REQUEST_COUNT.labels(path="/metrics").inc()
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
