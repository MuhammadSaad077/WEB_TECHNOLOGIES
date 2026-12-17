# BrickShop · Assignment 4

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

Same reference site as Assignment 2 — [LEGO Official Online Shop](https://www.lego.com/en-nl). BrickShop is a student project. Use fictional delivery details. Orders are stored in MongoDB. There is no payment or shipping service.

## Running the project

Follow the [server setup instructions](server/README.md) to start MongoDB and the Node.js server. Open <http://127.0.0.1:8000/>. Express 5 serves the frontend and the API on the same origin. No separate Live Server is needed.

The catalog and product detail pages fetch data from the database. The cart keeps product IDs and quantities in localStorage. Registration creates an account. Signing in returns a shopper to checkout if that is where they started. Only the server selects the order owner and calculates the total.

## Routes

| Method | Path | Success |
| --- | --- | --- |
| GET | /api/products | 200 · catalog |
| GET | /api/products/paris | 200 · single product by ID |
| POST | /api/auth/register | 201 · account created |
| POST | /api/auth/login | 200 · session cookie issued |
| GET | /api/auth/me | 200 · current email or null |
| POST | /api/auth/logout | 204 · session revoked |
| POST | /api/orders | 201 · order ID and total in cents |

Invalid input returns 400, invalid credentials or missing authentication return 401, missing sets return 404 and duplicate registrations return 409. The custom middleware adds a Server-Timing header. A route reference with live links is available at [the local docs page](http://127.0.0.1:8000/docs).

## Files

- [server/](server/README.md#server-structure) contains the Express app, routers, middleware, controllers and MongoDB models.
- `frontend/` holds the HTML pages. Styles live in `frontend/css/`, vanilla JavaScript in `frontend/js/` and artwork in `frontend/images/`. The Paris banner carries over the AI-assisted artwork from Assignment 3.
- `tests/` contains integration tests using temporary MongoDB databases. See the setup instructions before running them.
