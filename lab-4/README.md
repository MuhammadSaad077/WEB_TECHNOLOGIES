# BrickShop · Lab 4

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

This Node.js and Express lab has one API route, GET /api/products. It returns five fixed products as JSON with HTTP 200. The browser uses Fetch to display their names and prices. MongoDB is not needed for the lab.

## Run

Install Node.js 24 with npm. Stop Assignment 4 if it is using port 8000. From this lab-4 folder run the following commands.

```sh
npm ci
npm start
```

One Node process starts the API on port 8000 and serves the static site on port 5500. Open [the store](http://127.0.0.1:5500/) or [the raw response](http://127.0.0.1:8000/api/products). The two ports are separate browser origins. The API enables CORS for the local website. Use Ctrl+C to stop both listeners.

Run `npm test` to check the HTTP status, response format, product fields and cross-origin header.
