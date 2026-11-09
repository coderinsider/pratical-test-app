import pytest

from app import app as flask_app


@pytest.fixture
def client():
    flask_app.config["TESTING"] = True
    with flask_app.test_client() as client:
        yield client


def test_index_returns_200(client):
    response = client.get("/")
    assert response.status_code == 200


def test_analyze_missing_url_returns_400(client):
    response = client.post("/api/analyze", json={})
    assert response.status_code == 400


def test_analyze_empty_url_returns_400(client):
    response = client.post("/api/analyze", json={"url": ""})
    assert response.status_code == 400
