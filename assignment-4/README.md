# BrickShop · Assignment 4

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

Same reference site as Assignment 2 — [LEGO Official Online Shop](https://www.lego.com/en-nl). The storefront keeps the original BrickShop catalog, euro prices and AI-assisted Paris banner. This student demo stores orders without processing payment or shipping. Use fictional delivery details.

## Run locally

Start MongoDB Community Server. With Node.js 24 installed, run these commands from the repository root.

```sh
cd assignment-4
npm ci
npm run admin -- manager@example.com
npm start
```

The admin command is optional. Run it once with an unused email and save the generated password privately. Change it after signing in. Only the local CLI creates administrators. Public registration always creates a customer.

The first start builds React and seeds missing data. Later runs only need `npm start`. On Windows PowerShell use `npm.cmd` if script execution is blocked. See [server setup](server/README.md) for configuration and upgrade notes.

| Page | Default local URL | Access |
| --- | --- | --- |
| Store | [Home](http://127.0.0.1:5000/) · [Shop](http://127.0.0.1:5000/shop) | Public |
| Cart and checkout | [Cart](http://127.0.0.1:5000/cart) · [My orders](http://127.0.0.1:5000/orders) | Sign in to order |
| EJS dashboard | [Admin](http://127.0.0.1:5000/admin) | Admin session |
| React dashboard | [React admin](http://127.0.0.1:5000/react-admin/) | Separate admin JWT login |
| API | [Reference](http://127.0.0.1:5000/docs) · [Products](http://127.0.0.1:5000/api/products) | Public reads and protected writes |

## Project layout

- [server/](server/) contains the Express application, MongoDB models, routes, controllers, middleware and server-rendered EJS views.
- [frontend/](frontend/) contains the shared CSS, browser JavaScript and images. Express renders the page markup from [server/views/](server/views/).
- [react-app/](react-app/) is a Vite workspace with React Router, Context, Material UI, Axios and notistack. Express serves its build at `/react-admin/`.
- [tests/](tests/) exercises the HTTP API and database using Node's test runner.
- [postman_collection.json](postman_collection.json) includes session, customer JWT and administrator requests. Set local variables privately. Use a test database for the requests that change data.

## Design reference

Adapted the web architecture of [the course e-commerce demo](https://github.com/mua22/mern-fullstack-ecommerce-boilerplate/tree/7df379c4966d3aadf08d7204303185ba0921684e/web-app). Both dashboards manage the same catalog, image uploads, featured products, categories, order status and passwords. The customer JWT endpoints are available under `/api/shop`. This submission covers the website and API. The separate Expo app and APK are outside this web assignment.

The project keeps the Assignment 4 session endpoints, original product IDs and integer-cent totals. Database initialization preserves existing records. Admin credentials are generated locally.
