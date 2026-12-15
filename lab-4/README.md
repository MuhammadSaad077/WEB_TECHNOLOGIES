# BrickShop · Lab 4

Muhammad Saad Lodhi · FA24-BCS-077 · CSC336

FastAPI returns a fixed list of five products from `GET /api/products`. The separate plain HTML page requests the list and displays names and euro prices. No database is needed.

## Run locally

Use Python 3.10 or later. Open two terminals in the lab-4 directory. On Windows, replace `python` with `py` if necessary.

**Terminal 1 — API**

```sh
python -m pip install -r requirements.txt
python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — static website**

```sh
python -m http.server 5500 --bind 127.0.0.1 --directory site
```

- [Website](http://127.0.0.1:5500/)
- [JSON endpoint](http://127.0.0.1:8000/api/products)

Use these ports so the website origin matches the server's CORS configuration. The API only has one route. The website is served by a separate static server. Stop each server with Ctrl+C.
