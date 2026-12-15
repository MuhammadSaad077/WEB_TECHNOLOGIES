"""Run against a separate, temporary MongoDB database for each test."""
import os
import unittest
from datetime import datetime, timezone
from unittest.mock import patch
from uuid import uuid4

from bson import ObjectId
from fastapi.testclient import TestClient

from server.main import app


class StoreTests(unittest.TestCase):
    def setUp(self):
        name = "brickshop_test_" + uuid4().hex
        self.enterContext(patch.dict(os.environ, {"MONGODB_DB": name}))
        self.client = self.enterContext(TestClient(app))
        self.db = app.state.db
        self.addCleanup(self.db.client.drop_database, name)
        self.account = {"email": "student@example.com", "password": "sample-password"}
        self.order = {
            "items": [{"id": "paris", "quantity": 2}, {"id": "chiron", "quantity": 1}],
            "delivery": {"name": "Test Student", "email": self.account["email"],
                         "phone": "0300-1234567", "address": "Campus Road"},
        }

    def post(self, path, body):
        return self.client.post("/api/" + path, json=body)

    def sign_in(self):
        register = self.post("auth/register", self.account)
        self.assertEqual(register.status_code, 201)
        self.assertNotIn("password", register.text)
        login = self.post("auth/login", self.account)
        self.assertEqual(login.status_code, 200)
        self.assertIn("HttpOnly", login.headers["set-cookie"])

    def test_catalog(self):
        response = self.client.get("/api/products")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 8)
        self.assertIn("server-timing", response.headers)
        self.db.products.update_one({"_id": "paris"}, {"$set": {"price_cents": 4321}})
        self.assertEqual(self.client.get("/api/products/paris").json()["price"], 43.21)
        self.assertEqual(self.client.get("/api/products/unknown").status_code, 404)

    def test_credentials(self):
        self.sign_in()
        user = self.db.users.find_one()
        self.assertNotIn("password", user)
        self.assertTrue(user["password_hash"].startswith("$argon2id$"))
        duplicate = dict(self.account, email="STUDENT@example.com")
        self.assertEqual(self.post("auth/register", duplicate).status_code, 409)
        bad = dict(self.account, password="incorrect-password")
        self.assertEqual(self.post("auth/login", bad).status_code, 401)

    def test_saved_order(self):
        self.sign_in()
        response = self.post("orders", self.order)
        self.assertEqual(response.status_code, 201)
        saved = self.db.orders.find_one({"_id": ObjectId(response.json()["order_id"])})
        self.assertEqual(saved["total_cents"], 128497)
        self.assertEqual(saved["user_id"], self.db.users.find_one()["_id"])
        self.assertEqual(saved["items"][0]["unit_cents"], 62999)

    def test_login_required(self):
        self.assertEqual(self.post("orders", self.order).status_code, 401)
        self.sign_in()
        cookie = self.client.cookies.get("brickshop_session")
        self.assertEqual(self.client.post("/api/auth/logout").status_code, 204)
        self.client.cookies.set("brickshop_session", cookie)
        self.assertEqual(self.post("orders", self.order).status_code, 401)

    def test_expired_session(self):
        self.sign_in()
        past = datetime(2000, 1, 1, tzinfo=timezone.utc)
        self.db.sessions.update_one({}, {"$set": {"expires_at": past}})
        self.assertEqual(self.post("orders", self.order).status_code, 401)

    def test_order_validation(self):
        self.sign_in()
        item = self.order["items"][0]
        for lines in ([], [item, item], [dict(item, quantity=0)], [dict(item, quantity=True)],
                      [dict(item, price=0.01)]):
            self.assertEqual(self.post("orders", dict(self.order, items=lines)).status_code, 400)
        missing = dict(self.order, items=[{"id": "missing", "quantity": 1}])
        self.assertEqual(self.post("orders", missing).status_code, 404)
        self.order["delivery"]["phone"] = "123"
        self.assertEqual(self.post("orders", self.order).status_code, 400)
        self.assertEqual(self.db.orders.count_documents({}), 0)
