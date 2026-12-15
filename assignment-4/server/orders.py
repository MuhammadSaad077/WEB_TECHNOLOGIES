from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field

from .auth import EMAIL, require_user

router = APIRouter()


class CartItem(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str = Field(min_length=1, max_length=64)
    quantity: int = Field(strict=True, ge=1, le=999)


class Delivery(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(pattern=EMAIL, max_length=254)
    phone: str = Field(pattern=r"^(0|\+92[ -]?)3[0-9]{2}[ -]?[0-9]{7}$")
    address: str = Field(min_length=1, max_length=500)


class Order(BaseModel):
    model_config = ConfigDict(extra="forbid")
    items: list[CartItem] = Field(min_length=1, max_length=100)
    delivery: Delivery


@router.post("/api/orders", status_code=201)
def place_order(body: Order, request: Request, user=Depends(require_user)):
    db = request.app.state.db
    ids = [line.id for line in body.items]
    if len(ids) != len(set(ids)):
        raise HTTPException(400, "Combine duplicate items into one quantity.")
    products = {p["_id"]: p for p in db.products.find({"_id": {"$in": ids}})}
    lines = []
    total = 0
    for item in body.items:
        product = products.get(item.id)
        if not product:
            raise HTTPException(404, "One of the products is no longer available.")
        price = product["price_cents"]
        total += price * item.quantity
        lines.append({"id": item.id, "quantity": item.quantity, "unit_cents": price})

    result = db.orders.insert_one({
        "user_id": user["_id"],
        "items": lines,
        "total_cents": total,
        "currency": "EUR",
        "delivery": body.delivery.model_dump(),
        "created_at": datetime.now(timezone.utc),
    })
    return {"order_id": str(result.inserted_id), "total_cents": total}
