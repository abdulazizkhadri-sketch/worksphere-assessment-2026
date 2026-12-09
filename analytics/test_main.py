import jwt
import pytest
from fastapi.testclient import TestClient

from main import app, get_database_connection

client = TestClient(app)

TEST_SECRET = "worksphere-test-secret"


def create_token(payload):
    return jwt.encode(payload, TEST_SECRET, algorithm="HS256")


@pytest.fixture(autouse=True)
def configure_test_secret(monkeypatch):
    monkeypatch.setenv("JWT_SECRET", TEST_SECRET)


def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "WorkSphere Analytics API is running"
    }


def test_analytics_rejects_missing_token():
    response = client.get("/analytics/overview")

    assert response.status_code == 401
    assert response.json()["detail"] == "Authentication token required"


def test_analytics_rejects_invalid_token():
    response = client.get(
        "/analytics/overview",
        headers={"Authorization": "Bearer invalid-token"}
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or expired token"


def test_analytics_rejects_user_without_organization():
    token = create_token({"userId": 1, "role": "owner"})

    response = client.get(
        "/analytics/overview",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Organization access denied"


def test_health_endpoint_handles_database_failure(monkeypatch):
    def simulate_database_failure():
        raise Exception("Database unavailable")

    monkeypatch.setattr(
        "main.get_database_connection",
        simulate_database_failure
    )

    response = client.get("/health")

    assert response.status_code == 500
    assert response.json()["detail"] == "Database connection failed"
    