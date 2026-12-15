# BrickShop · Assignment 3

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

Same reference site as Assignment 2 — [LEGO Official Online Shop](https://www.lego.com/en-nl). This is a student exercise. The set descriptions and sample prices are for demonstration only.

## Run the website

In VS Code, open this folder and start Live Server on `index.html`. Alternatively, run `python -m http.server 8000 --bind 127.0.0.1` from this directory and visit <http://127.0.0.1:8000/>. Keep the same host and port for all pages. Opening the HTML file directly can block the JSON request.

## Features

- Load eight products from `products.json` and filter them by name or category.
- View individual sets, update quantities and remove items from the cart.
- Keep the cart across pages using localStorage and display the running total.
- Validate contact and delivery details before completing a simulated checkout. No orders or payments are sent.

## Visual design

The yellow bar and red logo continue the previous BrickShop design. The new hero is an AI-assisted illustration based on the Eiffel Tower photo in Assignment 2. The heading and links remain real HTML. At widths below 768px the text moves below the photograph. The product grid changes from four columns to two and then one. The garden set is named after the scene in the original image.

## Tests

Run `node tests/shop.cjs` with Node 18 or newer. The tests use the storefront scripts and product data with simulated DOM elements and storage. Browser layout and console checks are separate.
