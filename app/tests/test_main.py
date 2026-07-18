from fastapi.testclient import TestClient

from main import app


client = TestClient(app)


def test_root_returns_service_status() -> None:
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"service": "chaos-demo-app", "status": "ok"}


def test_health_is_healthy() -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_metrics_are_exposed() -> None:
    response = client.get("/metrics")

    assert response.status_code == 200
    assert "demo_app_requests_total" in response.text
