# BrickShop server

Start MongoDB Community Server. Use Node.js 24. In the assignment-4 directory run `npm ci` once, then `npm start`. On Windows, use `npm.cmd ci` and `npm.cmd start` if PowerShell blocks npm.ps1. Stop the process with Ctrl+C.

The default website is http://127.0.0.1:5000/. The default database is brickshop_a4 at mongodb://127.0.0.1:27017. [config/database.js](config/database.js) connects before the server listens and adds only missing products from [data/seed.js](data/seed.js). Restarting preserves existing prices, accounts and orders.

## Optional settings

The defaults work without a .env file. To override settings, use environment variables or copy .env.example to .env in assignment-4 if you do not already have one.

| Variable | Purpose |
| --- | --- |
| NODE_SHOP_PORT | Local port, default 5000 |
| NODE_SHOP_MONGO_URI | MongoDB connection URI including database name |
| NODE_SHOP_SESSION_SECRET | Private random secret for signing session cookies. The local default changes at restart. |
| COOKIE_SECURE | Use 0 for local HTTP and 1 for HTTPS |

Existing PORT, MONGODB_URI and MONGODB_DB settings still work. The NODE_SHOP variables take precedence. If the port is occupied, set `$env:NODE_SHOP_PORT="5001"` in PowerShell before starting. Keep .env private.

## HTTP API

| Method and path | Purpose | Success |
| --- | --- | --- |
| GET /api/products | Read all products from MongoDB | 200 |
| GET /api/products/:id | Read one product by ID | 200 |
| POST /api/auth/register | Save a unique email and bcrypt password hash | 201 |
| POST /api/auth/login | Verify credentials and start a session | 200 |
| POST /api/orders | Save the authenticated user's cart and delivery details | 201 |
| GET /api/auth/me | Show the current email or null in the storefront | 200 |
| POST /api/auth/logout | Destroy the session and clear its cookie | 204 |

Invalid requests return 400, failed authentication returns 401, unknown products return 404 and duplicate registration returns 409. The API middleware logs requests and sets Server-Timing. Express stores sessions in MongoDB and sends an HttpOnly cookie. Older Argon2 accounts can still sign in. Orders contain the authenticated user ID and prices in integer cents.

## Tests

Use `npm test` with local MongoDB running. The suite creates and drops a temporary brickshop_test_ database. Tests ignore .env. Use a local database URI in the test terminal.
