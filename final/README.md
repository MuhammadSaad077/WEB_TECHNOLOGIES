# BrickShop - Web Technologies Lab Final

**Name:** Muhammad Saad Lodhi

**Registration number:** FA24-BCS-077

**Course:** CSC336, Fall 2026

| Personal number | Calculation | Value |
| --- | --- | --- |
| N | Last two digits of registration number | 77 |
| P | (77 mod 5) + 8 | 10 products |
| S | (77 mod 4) + 4 | 5 products per page |
| L | (77 mod 6) + 2 | 7 (low stock when 0 < stock < 7) |

Same reference site as Assignment 2: LEGO Official Online Shop (https://www.lego.com/en-nl).
The original BrickShop header, Paris hero, card grid, Bootstrap styling and footer are reused through EJS views and shared partials. Express renders all pages on the server. MongoDB supplies the catalog, and the admin forms submit ordinary HTTP POST requests.

## Run locally

Use Node.js 24 (or another Node version supported by Mongoose 9) and start MongoDB Community Server locally.

From the repository root in PowerShell:

```powershell
cd final
Copy-Item .env.example .env
notepad .env
npm.cmd install
npm.cmd run seed
npm.cmd start
```

If `.env` already exists, skip the copy and edit it directly. On macOS or Linux use `cp .env.example .env` and `npm install`, `npm run seed`, `npm start`.

| Variable | Purpose |
| --- | --- |
| MONGO_URI | MongoDB connection URI, e.g. mongodb://127.0.0.1:27017/brickshop_final |
| PORT | HTTP port, optional, defaults to 3000 |
| ADMIN_PASSWORD | Choose a private password for the admin login |
| SESSION_SECRET | Choose a long random secret for signing session cookies |

Generate a random secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and place it in your local .env. Never commit the actual .env.

Open http://localhost:3000/ and http://localhost:3000/admin/login. Use the password you set in .env. If MongoDB is unavailable, the server prints a connection error and exits.

**Seed warning:** `npm run seed` deletes the products in the database selected by MONGO_URI and inserts 10 records. Re-running the seed restores those records exactly. Use a separate final database and seed before the live demonstration. Do not seed again after changing a price directly in MongoDB unless you want to reset the data.

The exam uses the Express session memory store for local demonstration. Restarting the server or destroying the session clears the session data.

## Shopping cart (optional enhancement)

Add a set using the product card or the details page, click the shopping bag to view the cart, change quantities or remove items. The server stores product IDs and quantities in the existing Express session and retrieves the latest prices and stock from MongoDB. It rejects quantities above available stock and removes unavailable products when the cart is viewed. Customer checkout and payment remain outside the final's scope.

## Routes

| Method and path | What it does |
| --- | --- |
| GET / | Render database products, supports q, category, sort and page |
| GET /products/:id | Render a single product or a styled 404 |
| GET /cart | Render the session cart with current database prices and totals |
| POST /cart/add | Add an in-stock product and quantity to the cart |
| POST /cart/:id/update | Change the quantity of a cart item within available stock |
| POST /cart/:id/remove | Remove a cart item |
| GET /admin/login | Show the admin login form |
| POST /admin/login | Verify ADMIN_PASSWORD, start session or return 401 |
| POST /admin/logout | Destroy the admin session and redirect |
| GET /admin/products | List all products for the authenticated admin |
| GET /admin/products/new | Show the add product form |
| POST /admin/products | Create a validated product, otherwise return 422 |
| GET /admin/products/:id/edit | Load a product in the edit form |
| POST /admin/products/:id | Update with Mongoose validators or return 422 |
| POST /admin/products/:id/delete | Delete an existing product |
| Any unknown request | Styled 404 (protected admin URLs first require login) |

The final error middleware logs unexpected errors and renders a generic 500 page. A session-protected route redirects unauthenticated visitors with the flash message "Please log in first".

## Files changed inside final/

All original coursework outside final/ remains unchanged. The first commit is the original Assignment_2 tree copied under final/. The following paths describe files added, moved, removed or changed since that baseline.

- `.env.example` (added)
- `.gitignore` (added)
- `app.js` (added)
- `db.js` (added)
- `index.html` (removed)
- `middleware/requireAdmin.js` (added)
- `models/Product.js` (added)
- `numbers.js` (added)
- `package-lock.json` (added)
- `package.json` (added)
- `product.html` (removed)
- `images/ET1.jpg` -> `public/images/ET1.jpg` (moved/converted)
- `images/brick_box.jpg` -> `public/images/brick_box.jpg` (moved/converted)
- `images/bugati.jpg` -> `public/images/bugati.jpg` (moved/converted)
- `images/castle.jpg` -> `public/images/castle.jpg` (moved/converted)
- `images/halloween.png` -> `public/images/halloween.png` (moved/converted)
- `images/image-1.jpg` -> `public/images/image-1.jpg` (moved/converted)
- `images/image-2.avif` -> `public/images/image-2.avif` (moved/converted)
- `images/image-3.jpg` -> `public/images/image-3.jpg` (moved/converted)
- `images/image-4.jpg` -> `public/images/image-4.jpg` (moved/converted)
- `images/image-5.jpg` -> `public/images/image-5.jpg` (moved/converted)
- `images/image-6.jpg` -> `public/images/image-6.jpg` (moved/converted)
- `images/image-7.jpg` -> `public/images/image-7.jpg` (moved/converted)
- `images/image-8.jpg` -> `public/images/image-8.jpg` (moved/converted)
- `images/lambo.jpg` -> `public/images/lambo.jpg` (moved/converted)
- `images/mellenium.jpg` -> `public/images/mellenium.jpg` (moved/converted)
- `images/orchid.jpg` -> `public/images/orchid.jpg` (moved/converted)
- `images/paris.webp` -> `public/images/paris.webp` (moved/converted)
- `images/points.png` -> `public/images/points.png` (moved/converted)
- `images/sale.png` -> `public/images/sale.png` (moved/converted)
- `images/sets.png` -> `public/images/sets.png` (moved/converted)
- `images/skyline.jpg` -> `public/images/skyline.jpg` (moved/converted)
- `style.css` -> `public/style.css` (moved/converted)
- `public/vendor/bootstrap-icons/LICENSE` (added)
- `public/vendor/bootstrap-icons/bootstrap-icons.css` (added)
- `public/vendor/bootstrap-icons/fonts/bootstrap-icons.woff` (added)
- `public/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2` (added)
- `public/vendor/bootstrap/LICENSE` (added)
- `public/vendor/bootstrap/bootstrap.bundle.min.js` (added)
- `public/vendor/bootstrap/bootstrap.min.css` (added)
- `routes/admin.js` (added)
- `routes/cart.js` (added, optional cart enhancement)
- `routes/shop.js` (added)
- `seed.js` (added)
- `views/admin/form.ejs` (added)
- `views/admin/login.ejs` (added)
- `views/admin/products.ejs` (added)
- `views/cart.ejs` (added, optional cart enhancement)
- `views/error.ejs` (added)
- `views/index.ejs` (added)
- `views/partials/footer.ejs` (added)
- `views/partials/header.ejs` (added)
- `views/product.ejs` (added)
- `README.md` (updated for final submission)
- `images/reference-screenshot.png` (reference-only screenshot omitted from the runnable final folder, preserved in Assignment_2)
- `FA24-BCS-077-final.pdf` (completion screenshots and source code)

The vendor files are unchanged copies of Bootstrap 5.3.3 and Bootstrap Icons 1.11.3, with their licenses included. package-lock.json is generated by npm.

## AI tools used

ChatGPT, for implementation assistance, debugging, browser verification, and preparation of the completion PDF.
