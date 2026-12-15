"""Run from assignment-4 with python -m uvicorn server.main:app."""
import os
from contextlib import asynccontextmanager
from pathlib import Path
from time import perf_counter

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pymongo import MongoClient
from pymongo.errors import PyMongoError

from . import auth, orders
from .seed import CATALOG


@asynccontextmanager
async def lifespan(app):
    uri = os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017")
    with MongoClient(uri, serverSelectionTimeoutMS=5000) as client:
        client.admin.command("ping")
        db = client[os.getenv("MONGODB_DB", "brickshop_a4")]
        # Repeated starts preserve changes to existing products.
        for product in CATALOG:
            db.products.update_one(
                {"_id": product["_id"]}, {"$setOnInsert": product}, upsert=True
            )
        db.users.create_index("email", unique=True)
        db.sessions.create_index("expires_at", expireAfterSeconds=0)
        app.state.db = db
        yield


app = FastAPI(title="BrickShop", lifespan=lifespan)


@app.middleware("http")
async def request_timing(request: Request, call_next):
    started = perf_counter()
    response = await call_next(request)
    elapsed = (perf_counter() - started) * 1000
    response.headers["Server-Timing"] = f"app;dur={elapsed:.2f}"
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def invalid_input(request, error):
    # Never echo a submitted password or full request body.
    field = error.errors()[0]["loc"][-1]
    return JSONResponse({"detail": f"Check the value for {field}."}, status_code=400)


@app.exception_handler(PyMongoError)
async def database_error(request, error):
    return JSONResponse({"detail": "Database unavailable. Try again."}, status_code=503)


def public_product(product):
    return {
        "id": product["_id"],
        "name": product["name"],
        "category": product["category"],
        "price": product["price_cents"] / 100,
        "image": product["image"],
        "description": product["description"],
    }


@app.get("/api/products")
def list_products(request: Request):
    return [public_product(p) for p in request.app.state.db.products.find()]


@app.get("/api/products/{product_id}")
def product_detail(product_id: str, request: Request):
    product = request.app.state.db.products.find_one({"_id": product_id})
    if not product:
        raise HTTPException(404, "Product not found.")
    return public_product(product)


app.include_router(auth.router)
app.include_router(orders.router)

# Keep this last so the API routes take precedence.
frontend = Path(__file__).resolve().parents[1] / "frontend"
app.mount("/", StaticFiles(directory=frontend, html=True), name="store")
