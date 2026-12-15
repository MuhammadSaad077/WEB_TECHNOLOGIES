# FastAPI and MongoDB setup

Use Python 3.11 or 3.12 and a running MongoDB Community server. The default connection is `mongodb://127.0.0.1:27017` and the default database is `brickshop_a4`. If MongoDB is installed as a Windows service, check that the MongoDB Server service is running. Compass is an optional viewer.

## Windows PowerShell

Open the repository root and run the following commands. The first three commands set up the project once.

```powershell
cd assignment-4
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r server/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn server.main:app --host 127.0.0.1 --port 8000
```

For Python 3.11 use `py -3.11` in the second command. For macOS or Linux, create the environment using `python3 -m venv .venv` and replace the Python executable in the last two commands with `.venv/bin/python`.

Open <http://127.0.0.1:8000/> in a browser. Stop Uvicorn with Ctrl+C. If port 8000 is already used by Lab 4, stop that server or choose another port and open the corresponding address.

## Database settings

The server checks MongoDB at startup. It inserts missing products and creates unique email and session expiry indexes. Subsequent runs preserve existing records. The collections are `products`, `users`, `sessions` and `orders`.

To use a different instance, set `MONGODB_URI` and optionally `MONGODB_DB` in the terminal environment before starting Uvicorn. Keep credentials out of tracked files. Set `COOKIE_SECURE=1` for HTTPS. The default is intended for local HTTP. If startup times out, check MongoDB and its connection string.

## Integration tests

Run from assignment-4. Use a local test instance where the test process can create and drop its own randomly named databases. The tests use the configured URI and override the database name with a unique test name.

```powershell
.\.venv\Scripts\python.exe -m pip install -r tests/requirements.txt
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```
