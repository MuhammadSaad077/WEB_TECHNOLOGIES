from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Disable generated documentation so this lab exposes a single endpoint.
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

# The HTML page runs on a separate local port.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["GET"],
)

products = [
    {"id": "paris", "name": "Eiffel Tower", "price": 629.99},
    {"id": "falcon", "name": "Millennium Falcon", "price": 169.99},
    {"id": "blossom", "name": "Spring Garden", "price": 49.99},
    {"id": "sian", "name": "Lamborghini Sián", "price": 449.99},
    {"id": "castle", "name": "Hogwarts Castle", "price": 149.99},
]


@app.get("/api/products", status_code=200)
def get_products():
    return products
