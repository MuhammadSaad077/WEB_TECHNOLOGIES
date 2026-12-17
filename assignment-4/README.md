# BrickShop · Assignment 4

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

Same reference site as Assignment 2 — [LEGO Official Online Shop](https://www.lego.com/en-nl). BrickShop retains the Paris banner and the responsive HTML, CSS and JavaScript storefront from Assignment 3. Use fictional delivery details. The checkout saves a student demo order without taking payment.

## Run locally

Start MongoDB Community Server and use Node.js 24. From the repository root run the following commands.

```sh
cd assignment-4
npm ci
npm start
```

Open [BrickShop](http://127.0.0.1:5000/). If a port override is present, use the URL printed by the terminal. Express serves both the HTML pages and the API. See [server setup](server/README.md) for Windows, environment variables and tests.

## Storefront

The browser loads [the catalog](http://127.0.0.1:5000/api/products) and [product details](http://127.0.0.1:5000/api/products/paris) with Fetch. JavaScript renders the cards, filters the catalog and calculates the running cart total. The in-memory cart saves only product IDs and quantities in localStorage between pages.

Add a set, open the cart and select Checkout. Register an account and sign in. The checkout form validates email and phone input. The server checks the session, validates the cart and delivery fields, looks up current prices in MongoDB and saves the order under the signed-in account.

## Project files

- [frontend/](frontend/) contains the HTML pages, scripts, CSS and images.
- [server/](server/) contains the Express routes, controllers, middleware, Mongoose models and initial product data.
- [tests/](tests/) contains HTTP and database integration tests.

The backend follows the organization of the [course web demo](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/tree/7df379c4966d3aadf08d7204303185ba0921684e/web-app) for configuration, routing, models and session login.
