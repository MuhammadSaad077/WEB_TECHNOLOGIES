# BrickShop · Assignment 3

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

Same reference site as Assignment 2 — [LEGO Official Online Shop](https://www.lego.com/en-nl). This is a student exercise. The set descriptions and sample prices are for demonstration only.

## Run the website

In VS Code, open this folder and start Live Server on `index.html`. Alternatively, run `python -m http.server 8000 --bind 127.0.0.1` from this directory and visit <http://127.0.0.1:8000/>. Keep the same host and port for all pages. Opening the HTML file directly can block the JSON request.

## Viva walkthrough

1. Open the Network panel and reload. Find the request for `products.json`. In `shop.js`, the async start function waits for fetch and checks response.ok before parsing JSON. The eight products are stored in the JSON file.
2. In `catalog.js`, filter narrows the catalog by category and search term. map transforms each set into a card. One click listener on the grid handles every button even after a filter redraws the cards.
3. Add a Bugatti Chiron. Open the featured Eiffel Tower set, press + and add two. The header should read 3. The product page reads the id from its URL. The badge counts units, not distinct rows.
4. Open the cart. The total should be €1,284.97. Reload and explain how JSON.stringify saves IDs and quantities in localStorage and JSON.parse restores the array. The app calculates with integer cents to avoid rounding errors.
5. Remove the Chiron and decrease the tower quantity. The total should be €629.99. In `cart.js`, filter removes rows, map redraws them and reduce in `shop.js` adds line totals. The minimum is one. Remove deletes a row.
6. Enter invalid checkout details. The submit handler prevents navigation and focuses the first invalid field. Try student@example.com and 0300-1234567. The phone expression also accepts +92 300 1234567. Completing the demo clears the cart. No contact information is stored or sent. Assignment 4 will need independent server validation and real orders.

## Visual design

The yellow bar and red logo continue the previous BrickShop design. The new hero is an AI-assisted illustration based on the Eiffel Tower photo in Assignment 2. The heading and links remain real HTML. At widths below 768px the text moves below the photograph. The product grid changes from four columns to two and then one. The garden set is named after the scene in the original image.

## Checks and submission evidence

Run `node tests/shop.cjs` with Node 18 or newer. The checks use the real scripts and JSON with simulated DOM elements and storage. They do not render CSS. For the browser review, test 375px, 768px and desktop widths, try the walkthrough with the Console open and capture the running pages and error-free Console for the completion report. The included report documents the Node checks and source code. It still needs browser evidence and the original course statement before submission.
