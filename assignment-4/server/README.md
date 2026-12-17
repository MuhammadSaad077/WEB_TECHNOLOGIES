# BrickShop server

Run commands in `assignment-4/` with Node.js 24 and MongoDB Community running. Compass is an optional database viewer.

## Setup

```sh
npm ci
npm run admin -- manager@example.com
npm start
```

Use an unused email for the optional admin command. Save the generated password. Once created, the same account works for both panels. A server restart only needs `npm start`. The default URL is http://127.0.0.1:5000/. Use the URL printed by the terminal if you have an existing port override. Open the Express URL directly. EJS requires the server.

## Configuration and data

[config/default.json](config/default.json) provides local defaults. The config package reads [environment mappings](config/custom-environment-variables.json). An optional `.env` belongs alongside package.json. Copy .env.example only for a new setup. Keep any existing settings.

| Setting | Meaning |
| --- | --- |
| NODE_SHOP_MONGO_URI | Full MongoDB URI including database. Default mongodb://127.0.0.1:27017/brickshop_a4 |
| NODE_SHOP_PORT | Port 5000 by default |
| NODE_SHOP_SESSION_SECRET | Session and signed cart cookie secret |
| NODE_SHOP_JWT_SECRET | Separate JWT signing secret |
| COOKIE_SECURE | 0 for local HTTP and 1 for HTTPS |

The new port and URI settings take precedence over legacy PORT, MONGODB_URI and MONGODB_DB. Leave the new settings unset to use the old ones. To change the port in PowerShell, use `$env:NODE_SHOP_PORT="5001"` before starting.

Local secrets are random on each start unless supplied. Set two separate long random values to keep cookies and JWTs valid between restarts. Generate each with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Never commit real secrets. Run this coursework locally.

The first connection creates category records and slugs for old sets, initializes featured flags and inserts missing sets. Existing users, prices and orders are retained. Old Argon2 accounts can sign in. New passwords use bcrypt. Sign in again after upgrading. The new cart uses a signed HttpOnly cookie, so add items from any earlier localStorage cart again. Deliberately deleted sets stay deleted after restarting. Run `npm run seed` to restore missing seed items. Uploads stay in frontend/images/uploads on the local machine.

## Request flow

[server.js](server.js) connects to MongoDB before listening. [app.js](app.js) configures Express, parsers, sessions, static files and routes. [middlewares/](middlewares/) handles timing, logs, authentication, validation, uploads and errors. [controllers/](controllers/) shares catalog and order operations between [routes/](routes/). [models/](models/) defines Mongoose relationships for users, categories, products and orders.

The storefront loads EJS views, then fetches products, login and checkout data. Express sessions use MongoDB web_sessions with an eight-hour cookie. The React panel sends an admin JWT in x-auth-token. It stores the token in localStorage and removes it at sign-out. JWTs expire in ten hours. Changing an admin password invalidates older tokens. Customer and admin permissions are checked on the server.

| Request | Result |
| --- | --- |
| GET /api/products and /api/products/:id | All products or one product, with prices in euros |
| POST /api/auth/register and /api/auth/login | Create account (201) and start session (200) |
| GET /api/auth/me and POST /api/auth/logout | Current email or null, then sign out (204) |
| POST /api/orders | Session required. Accept IDs, quantities and delivery details. Look up current prices and return 201 with order_id and total_cents |
| POST /api/auth | Admin JWT |
| POST /api/auth/change-password | Change current admin password |
| GET /api/categories | Collection list |
| POST, PUT, DELETE /api/products | Admin creates on the collection or modifies /:id. Image uploads accept PNG, WebP and JPEG up to 2 MB |
| POST /api/categories and DELETE /api/categories/:id | Admin category operations |
| GET /api/orders and /api/orders/:id | Admin order list and details |
| PUT /api/orders/:id/status | Admin sets pending, shipped, delivered or cancelled |
| /api/shop | Customer register, login, me, home, product search, detail and order history with JWT |

## Development and tests

Use `npm run dev` for nodemon. Use `npm run dev -w react-app` in another terminal for Vite live reload. Its proxy defaults to port 5000. Set NODE_SHOP_PORT in that terminal for a custom backend port. Use `npm run build` to rebuild React manually.

Run `npm test` with a local MongoDB server. Tests use a random brickshop_test_ database, drop it on completion and ignore .env. Avoid exporting a remote database URI in the test shell. The integration suite checks authentication, role restrictions, order ownership and pricing, password changes, old hashes, migration, reseeding and rendered pages.
