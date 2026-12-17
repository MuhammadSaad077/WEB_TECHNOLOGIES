# BrickShop server

Use Node.js 24 with npm and a running MongoDB Community server. MongoDB Compass is optional. The default URI is `mongodb://127.0.0.1:27017` and the database is `brickshop_a4`.

## Local setup

Open a terminal at the repository root. Stop Lab 4 first because it also uses port 8000.

```sh
cd assignment-4
npm ci
npm start
```

The package and lockfile live in assignment-4. Repeat npm ci after changing dependencies. For later runs, use npm start in that folder. On Windows, use npm.cmd if PowerShell blocks npm.ps1. Use npm run dev for automatic restart while editing. Stop the server with Ctrl+C.

Open [BrickShop](http://127.0.0.1:8000/), [the route reference](http://127.0.0.1:8000/docs) or [the product list](http://127.0.0.1:8000/api/products). Express serves both the frontend and API. Opening the HTML file directly bypasses the server.

## Data and settings

The MongoDB driver connects before Express listens. Startup inserts only missing product IDs, creates a unique email index and sets up expiry for sessions. Existing users, products and orders remain in place. Passwords use Argon2id. A session lasts eight hours. The API checks expiry on every lookup.

Local defaults require no configuration file. For overrides, copy .env.example to .env in assignment-4 and restart. Node loads that file at startup. Values set in the terminal take precedence. Keep credentials out of Git.

- MONGODB_URI selects the database server. If startup times out, check the MongoDB Server service and URI.
- MONGODB_DB selects the database name.
- PORT selects the local HTTP port.
- COOKIE_SECURE defaults to 0 for local HTTP. Use 1 for HTTPS.

## Tests

Run `npm test` from assignment-4. The tests use the Node test runner, a temporary HTTP port and a random brickshop_test_ database. They drop that test database on completion. Use a local instance with permission to create and drop temporary databases. To use a custom test server, export MONGODB_URI in the test terminal. Tests do not read .env or use MONGODB_DB.

## Server structure

| Location | Responsibility |
| --- | --- |
| [index.js](index.js) | Load settings, connect to MongoDB, start the HTTP listener and handle shutdown. |
| [app.js](app.js) | Create the Express app, mount middleware and routers, and serve the storefront and API reference. |
| [config/database.js](config/database.js) | Open the MongoDB connection and initialize collections through the models. |
| [data/products.js](data/products.js) | Supply initial product records for missing IDs. |
| [routes/](routes/) | Match HTTP methods and paths to middleware and controllers. |
| [middleware/](middleware/) | Measure request time, check sessions, validate input and handle errors. |
| [controllers/](controllers/) | Handle catalog, account and checkout requests and send HTTP responses. |
| [models/](models/) | Read and write products, users, sessions and orders with the MongoDB driver. |

### Example request

For `POST /api/orders`, [the orders router](routes/orders.js) runs the session lookup and sign-in check before validating the cart and delivery details. [The controller](controllers/orders.js) gets current prices from [the product model](models/product.js). [The order model](models/order.js) calculates the total in cents and records the signed-in user's ID. The controller returns HTTP 201 with the order ID and total.
