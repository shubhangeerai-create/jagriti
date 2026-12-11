import os

os.environ.update(USE_MOCK_DB="true", JWT_SECRET="x" * 40, ADMIN_EMAIL="admin@test.in", ADMIN_PASSWORD="AdminPass1", ENV="development")

import pytest
from fastapi.testclient import TestClient

from app.main import app

PW = "Passw0rd!"


@pytest.fixture(scope="module")
def c():
    with TestClient(app) as client:
        yield client


def auth(tok):
    return {"Authorization": f"Bearer {tok}"}


def register(c, email="a@b.in", name="Asha Devi"):
    return c.post("/api/auth/register", json={"name": name, "email": email, "password": PW})


def test_health_and_seed(c):
    assert c.get("/api/health").json()["database"] == "ok"
    assert c.get("/api/schemes?page_size=50").json()["total"] == 12
    assert len(c.get("/api/categories").json()) == 8


def test_list_search_filter_paginate(c):
    p1 = c.get("/api/schemes").json()
    assert len(p1["items"]) == 6 and p1["pages"] == 2
    assert len(c.get("/api/schemes?page=2").json()["items"]) == 6
    assert c.get("/api/schemes?q=kisan").json()["total"] >= 1
    assert all(s["category"] == "healthcare" for s in c.get("/api/schemes?category=healthcare").json()["items"])
    assert c.get("/api/schemes?group=farmer").json()["total"] == 2
    assert c.get("/api/schemes?q=.*").json()["total"] == 0          # regex characters are escaped
    assert c.get("/api/schemes?state=Bihar").json()["total"] == 12   # national schemes match any state
    inc = c.get("/api/schemes?elig=income&page_size=50").json()["total"]
    opn = c.get("/api/schemes?elig=open&page_size=50").json()["total"]
    assert inc + opn == 12
    assert c.get("/api/schemes?page_size=500").status_code == 422


def test_scheme_detail(c):
    s = c.get("/api/schemes/pm-kisan").json()
    assert s["url"].startswith("https://") and s["docs"]
    assert c.get("/api/schemes/nope").status_code == 404


def test_register_login_me(c):
    r = register(c)
    assert r.status_code == 201 and r.json()["user"]["role"] == "user"
    assert "password" not in r.text
    assert register(c).status_code == 409
    assert c.post("/api/auth/login", json={"email": "a@b.in", "password": "wrongpass1"}).status_code == 401
    assert c.post("/api/auth/login", json={"email": "ghost@b.in", "password": PW}).status_code == 401
    tok = c.post("/api/auth/login", json={"email": "A@B.in", "password": PW}).json()["access_token"]
    assert c.get("/api/users/me", headers=auth(tok)).json()["email"] == "a@b.in"
    assert c.get("/api/users/me").status_code == 401
    assert c.get("/api/users/me", headers=auth("garbage")).status_code == 401


def test_validation_and_sanitising(c):
    assert c.post("/api/auth/register", json={"name": "X", "email": "bad", "password": "short"}).status_code == 422
    assert c.post("/api/auth/register", json={"name": "Ram Lal", "email": "r@b.in", "password": "onlyletters"}).status_code == 422
    r = c.post("/api/auth/register", json={"name": "<script>alert(1)</script>Ravi K", "email": "ravi@b.in", "password": PW})
    assert r.json()["user"]["name"] == "alert(1)Ravi K"  # tags removed


def test_profile_recent_saved(c):
    tok = c.post("/api/auth/login", json={"email": "a@b.in", "password": PW}).json()["access_token"]
    h = auth(tok)
    u = c.put("/api/users/me", headers=h, json={"preferred_language": "hi", "preferences": {"state": "Bihar", "categories": ["agriculture"]}}).json()
    assert u["preferred_language"] == "hi" and u["preferences"]["state"] == "Bihar"
    assert c.put("/api/users/me", headers=h, json={"preferred_language": "fr"}).status_code == 422
    c.post("/api/users/me/recent", headers=h, json={"scheme_id": "pm-kisan"})
    c.post("/api/users/me/recent", headers=h, json={"scheme_id": "pm-jay"})
    c.post("/api/users/me/recent", headers=h, json={"scheme_id": "pm-kisan"})
    assert [s["id"] for s in c.get("/api/users/me/recent", headers=h).json()] == ["pm-kisan", "pm-jay"]
    assert c.post("/api/saved/pm-kisan", headers=h).status_code == 201
    assert c.post("/api/saved/pm-kisan", headers=h).status_code == 201  # no duplicate
    assert c.post("/api/saved/nope", headers=h).status_code == 404
    assert [s["id"] for s in c.get("/api/saved", headers=h).json()] == ["pm-kisan"]
    assert c.get("/api/saved").status_code == 401
    c.delete("/api/saved/pm-kisan", headers=h)
    assert c.get("/api/saved", headers=h).json() == []


def test_eligibility(c):
    body = {"age": "a36", "state": "Bihar", "occupation": "farmer", "income": "b1", "gender": "male", "category": "farmer"}
    ids = [r["scheme"]["id"] for r in c.post("/api/eligibility/match", json=body).json()["results"]]
    assert "pm-kisan" in ids and "pmfby" in ids and "pmuy" not in ids and "nsp" not in ids
    body.update(income="a6")
    ids = [r["scheme"]["id"] for r in c.post("/api/eligibility/match", json=body).json()["results"]]
    assert "pm-jay" not in ids
    assert c.post("/api/eligibility/match", json={**body, "age": "old"}).status_code == 422


def test_feedback(c):
    ok = {"name": "Sita", "email": "s@b.in", "subject": "Great site", "message": "This helped me find a scheme."}
    assert c.post("/api/feedback", json=ok).status_code == 201
    assert c.post("/api/feedback", json={**ok, "email": "nope"}).status_code == 422
    assert c.post("/api/feedback", json={**ok, "message": "short"}).status_code == 422


def test_password_reset(c):
    register(c, "reset@b.in", "Reset User")
    tok = c.post("/api/auth/forgot-password", json={"email": "reset@b.in"}).json()["dev_reset_token"]
    assert "dev_reset_token" not in c.post("/api/auth/forgot-password", json={"email": "none@b.in"}).json()
    assert c.get("/api/users/me", headers=auth(tok)).status_code == 401  # reset token is not a login token
    assert c.post("/api/auth/reset-password", json={"token": tok, "new_password": "NewPass123"}).status_code == 200
    assert c.post("/api/auth/reset-password", json={"token": tok, "new_password": "Another123"}).status_code == 400  # one use only
    assert c.post("/api/auth/login", json={"email": "reset@b.in", "password": "NewPass123"}).status_code == 200


def test_admin_access_and_crud(c):
    user_tok = c.post("/api/auth/login", json={"email": "a@b.in", "password": PW}).json()["access_token"]
    assert c.get("/api/admin/stats", headers=auth(user_tok)).status_code == 403
    assert c.get("/api/admin/stats").status_code == 401
    adm = c.post("/api/auth/login", json={"email": "admin@test.in", "password": "AdminPass1"}).json()
    ah = auth(adm["access_token"])
    assert adm["user"]["role"] == "admin"
    assert c.get("/api/admin/stats", headers=ah).json()["schemes"] == 12

    new = {
        "category": "agriculture", "groups": ["farmer"], "url": "https://example.gov.in/test",
        "name": {"en": "Test Scheme"}, "desc": {"en": "A test"}, "eligibility": {"en": "Anyone"},
        "benefits": {"en": "Help"}, "dept": {"en": "Test Dept", "hi": "परीक्षण विभाग"},
        "rules": {"categories": ["farmer"]}, "docs": ["ID"], "steps": ["Apply"],
    }
    r = c.post("/api/admin/schemes", headers=ah, json=new)
    assert r.status_code == 201 and r.json()["id"] == "test-scheme" and r.json()["name"]["hi"] == "Test Scheme"
    assert c.post("/api/admin/schemes", headers=ah, json=new).status_code == 409
    assert c.post("/api/admin/schemes", headers=ah, json={**new, "category": "nope", "name": {"en": "Other"}}).status_code == 422
    assert c.post("/api/admin/schemes", headers=ah, json={**new, "url": "http://insecure.in", "name": {"en": "Z1"}}).status_code == 422
    assert c.get("/api/schemes/test-scheme").status_code == 200
    r = c.put("/api/admin/schemes/test-scheme", headers=ah, json={**new, "desc": {"en": "Updated text"}})
    assert r.json()["desc"]["en"] == "Updated text"
    assert c.delete("/api/admin/schemes/test-scheme", headers=ah).status_code == 200
    assert c.get("/api/schemes/test-scheme").status_code == 404

    assert c.post("/api/admin/categories", headers=ah, json={"key": "sports", "name": {"en": "Sports"}}).status_code == 201
    assert c.delete("/api/admin/categories/agriculture", headers=ah).status_code == 409  # still in use
    assert c.delete("/api/admin/categories/sports", headers=ah).status_code == 200

    users = c.get("/api/admin/users", headers=ah).json()
    assert all("password" not in str(u) for u in users)
    target = next(u for u in users if u["email"] == "a@b.in")
    assert c.put(f"/api/admin/users/{target['id']}/role", headers=ah, json={"role": "admin"}).json()["role"] == "admin"
    assert c.put(f"/api/admin/users/{adm['user']['id']}/role", headers=ah, json={"role": "user"}).status_code == 400
    assert c.delete(f"/api/admin/users/{adm['user']['id']}", headers=ah).status_code == 400
    assert c.delete(f"/api/admin/users/{target['id']}", headers=ah).status_code == 200
    assert c.get("/api/admin/feedback", headers=ah).json()[0]["subject"]
