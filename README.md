# Task 4 — User CRUD REST API

A clean, beginner-friendly **REST API** built with **Node.js** and **Express** (`v5`) for managing users (`name`, `email`, `age`).  
Every layer is separated cleanly (`routes` → `middleware` → `controllers` → `data`), so the project is easy to understand, test, maintain, and extend.

- **GitHub Repository:** https://github.com/Vignesh-SVK24/Rest-API-task4
- **CI Pipeline:** Automated tests run on every push and pull request to `main` via GitHub Actions (`.github/workflows/ci.yml`).

---

## Benefits & Highlights

- **Zero Extra Bloat:** Uses only **1 dependency** (`express`). Automated testing uses Node's built-in `node:test` runner and `fetch` API.
- **Clean Layered Architecture:** Routes, validation, error handling, controllers, and data access each live in their own file — beginner-friendly and easy to debug.
- **MySQL-Ready Data Layer:** All storage logic is isolated in `src/data/userData.js` using `async` functions. Replacing in-memory storage with MySQL later only requires changing that single file.
- **Strong Input Validation & Safety:** Trims strings, lowercases emails, rejects invalid IDs/types/ranges, prevents duplicate emails (`409 Conflict`), and catches malformed JSON (`400 Bad Request`) without crashing or leaking stack traces.
- **Full CRUD + Extras:** Supports `GET`, `POST`, `PUT`, `PATCH` (partial updates), `DELETE`, plus optional case-insensitive search and pagination (`?search=&page=&limit=`).
- **Multiple Ways to Test:** Includes an automated test suite (`19` tests), an importable Postman collection (`postman_collection.json`), and a one-click VS Code REST Client file (`requests.http`).
- **Built-in CI Verification:** GitHub Actions runs `npm ci` and `npm test` automatically so broken code is caught immediately.

---

## How a Request Flows

```text
Client (Postman / Hoppscotch / Terminal / Browser)
   │
   ▼
server.js (starts HTTP server on PORT, default 3000)
   │
   ▼
src/app.js (parses JSON with express.json())
   │
   ▼
src/routes/userRoutes.js (/api/users)
   │
   ▼
src/middleware/validateUser.js (checks :id & request body)
   │
   ▼
src/controllers/userController.js (business logic & HTTP status codes)
   │
   ▼
src/data/userData.js (async data access — in-memory store today)
   │
   ▼
JSON Response  (errors flow to src/middleware/errorHandler.js)
```

---

## Project Structure

```text
Rest-API-task4/
├── server.js                      # Entry point: starts the HTTP server on PORT (default 3000)
├── package.json                   # Project metadata, scripts (start, dev, test), and Express dependency
├── package-lock.json              # Locked dependency versions for reproducible installs
├── .gitignore                     # Ignores node_modules and .env
├── .env.example                   # Template environment variables (safe placeholders only)
├── postman_collection.json        # Ready-to-import Postman v2.1 collection (8 requests)
├── requests.http                  # One-click requests for VS Code REST Client extension
├── README.md                      # Complete setup, usage, testing, and API guide
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions workflow: runs npm ci & npm test
├── sql/
│   └── schema.sql                 # Starter MySQL database & users table schema
├── src/
│   ├── app.js                     # Configures Express app, middleware, routes, and error handlers
│   ├── routes/
│   │   └── userRoutes.js          # Maps /api/users URLs to validation and controller functions
│   ├── controllers/
│   │   └── userController.js      # Request/response logic for User CRUD + search/pagination
│   ├── middleware/
│   │   ├── validateUser.js        # Validates :id, full body (POST/PUT), and partial body (PATCH)
│   │   └── errorHandler.js        # 404 route handler, malformed JSON handler, and 500 error handler
│   └── data/
│       └── userData.js            # Isolated async data access layer (in-memory store)
└── tests/
    └── users.test.js              # 19 automated integration tests using node:test
```

---

## Prerequisites

Install these before running the project:
- **Node.js `18.11+`** (needed for built-in `node --watch` and `node:test`; tested on `v24.13.1`)
- **npm** (comes bundled with Node.js; tested on `11.8.0`)
- **Git** (to clone the repository)

Verify your versions in a terminal:

```powershell
node -v
npm -v
git --version
```

---

## Step-by-Step Terminal Setup & Installation

### 1. Clone the repository

```powershell
git clone https://github.com/Vignesh-SVK24/Rest-API-task4.git
```

### 2. Move into the project folder

```powershell
cd Rest-API-task4
```

### 3. Install dependencies

```powershell
npm install
```

This installs Express (`express` `^5.3.0`) into `node_modules/`.

### 4. Start the server

**Development mode (recommended — auto-restarts whenever you save a file):**

```powershell
npm run dev
```

**Production / normal mode:**

```powershell
npm start
```

You should see:

```text
Server is running at http://localhost:3000
```

> **Tip:** To run on a different port:
> - PowerShell: `$env:PORT=4000; npm start`
> - macOS / Linux (Bash): `PORT=4000 npm start`

### 5. Stop the server

Press **`Ctrl + C`** in the terminal where the server is running.

---

## Ways to Test the API (Step by Step)

### Option A: Automated Tests (Fastest — No Server Needed)

Run this inside `Rest-API-task4`:

```powershell
npm test
```

Runs all **19 automated tests** (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, search, pagination, validation, duplicate emails, malformed JSON, and `404` routes) on a temporary port so it won't conflict with `npm run dev`.

---

### Option B: Postman

1. Start the server with `npm run dev`.
2. Open **Postman** → click **Import**.
3. Select `postman_collection.json` from this repo folder.
4. Confirm the collection variable `baseUrl` is `http://localhost:3000`.
5. Run the requests in order:
   1. **Health Check** — `GET /` (`200 OK`)
   2. **Create User** — `POST /api/users` (`201 Created`)
   3. **Get All Users** — `GET /api/users` (`200 OK`)
   4. **Get User By ID** — `GET /api/users/1` (`200 OK`)
   5. **Update User (PUT)** — `PUT /api/users/1` (`200 OK`)
   6. **Partially Update User (PATCH)** — `PATCH /api/users/1` (`200 OK`)
   7. **Search & Paginate Users** — `GET /api/users?search=alice&page=1&limit=10` (`200 OK`)
   8. **Delete User** — `DELETE /api/users/1` (`200 OK`)

---

### Option C: VS Code / Antigravity IDE (`REST Client` Extension)

1. Install the **REST Client** extension (`humao.rest-client`) from the Extensions panel.
2. Start the server with `npm run dev`.
3. Open `requests.http`.
4. Click **Send Request** directly above any of the 8 endpoints.

---

### Option D: Hoppscotch

Because browsers block `https://hoppscotch.io` from calling `http://localhost:3000` (Mixed Content / CORS):
1. Use the **Hoppscotch Desktop App** (easiest), **or** install the **Hoppscotch Browser Extension** and switch the interceptor to **Extension**.
2. Go to **Collections** → **Import** → **Import from Postman** → select `postman_collection.json`.
3. Make sure `baseUrl` is `http://localhost:3000`, start `npm run dev`, and click **Send** on each request.

---

### Option E: Terminal Commands (Zero Extra Tools)

With `npm run dev` running in one terminal, open a **second** terminal and run:

**Windows PowerShell (`Invoke-RestMethod`):**

```powershell
# 1. Health check
Invoke-RestMethod http://localhost:3000/

# 2. Create user
Invoke-RestMethod http://localhost:3000/api/users -Method Post -ContentType "application/json" -Body '{"name":"Alice Johnson","email":"alice@example.com","age":24}'

# 3. Get all users
Invoke-RestMethod http://localhost:3000/api/users

# 4. Get user by ID
Invoke-RestMethod http://localhost:3000/api/users/1

# 5. Full update (PUT)
Invoke-RestMethod http://localhost:3000/api/users/1 -Method Put -ContentType "application/json" -Body '{"name":"Alice Smith","email":"alice@example.com","age":25}'

# 6. Partial update (PATCH)
Invoke-RestMethod http://localhost:3000/api/users/1 -Method Patch -ContentType "application/json" -Body '{"age":26}'

# 7. Search & paginate
Invoke-RestMethod "http://localhost:3000/api/users?search=alice&page=1&limit=10"

# 8. Delete user
Invoke-RestMethod http://localhost:3000/api/users/1 -Method Delete
```

**macOS / Linux / Git Bash (`curl`):**

```bash
curl http://localhost:3000/
curl -X POST http://localhost:3000/api/users -H "Content-Type: application/json" -d '{"name":"Alice Johnson","email":"alice@example.com","age":24}'
curl http://localhost:3000/api/users
curl http://localhost:3000/api/users/1
curl -X PUT http://localhost:3000/api/users/1 -H "Content-Type: application/json" -d '{"name":"Alice Smith","email":"alice@example.com","age":25}'
curl -X PATCH http://localhost:3000/api/users/1 -H "Content-Type: application/json" -d '{"age":26}'
curl "http://localhost:3000/api/users?search=alice&page=1&limit=10"
curl -X DELETE http://localhost:3000/api/users/1
```

---

## API Reference

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/` | Health check | `200 OK` |
| `GET` | `/api/users` | Get all users (supports optional `?search=&page=&limit=`) | `200 OK` |
| `GET` | `/api/users/:id` | Get a single user by ID | `200 OK` |
| `POST` | `/api/users` | Create a new user | `201 Created` |
| `PUT` | `/api/users/:id` | Replace all fields of an existing user | `200 OK` |
| `PATCH` | `/api/users/:id` | Partially update one or more fields of a user | `200 OK` |
| `DELETE` | `/api/users/:id` | Delete a user | `200 OK` |

### Query Parameters (`GET /api/users`)
- `search` — Optional case-insensitive filter matching `name` or `email`
- `page` — Optional positive integer (defaults to `1` if `limit` is provided)
- `limit` — Optional integer between `1` and `100` (defaults to `10` if `page` is provided)

### Validation Rules
- `name`: required on `POST`/`PUT`, string between `2` and `100` characters (trimmed)
- `email`: required on `POST`/`PUT`, valid email format (trimmed, lowercased, must be unique)
- `age`: required on `POST`/`PUT`, integer number between `1` and `120` (strings like `"25"` are rejected)
- `PATCH`: requires at least one allowed field (`name`, `email`, or `age`)
- `:id`: positive integer

### Error Status Codes
- `400 Bad Request` — Invalid `:id`, validation error, invalid query parameter, or malformed JSON body
- `404 Not Found` — User not found or unknown route
- `409 Conflict` — Email already belongs to another user
- `500 Internal Server Error` — Unexpected server error (internal details are never leaked)

### Sample Requests & Responses

**`POST /api/users` — Request Body:**

```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "age": 24
}
```

**`POST /api/users` — Response (`201 Created`):**

```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "age": 24,
    "createdAt": "2026-12-29T16:45:00.000Z",
    "updatedAt": "2026-12-29T16:45:00.000Z"
  }
}
```

**`PATCH /api/users/1` — Request Body:**

```json
{
  "age": 26
}
```

**`GET /api/users?search=alice&page=1&limit=10` — Response (`200 OK`):**

```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "data": [
    {
      "id": 1,
      "name": "Alice Johnson",
      "email": "alice@example.com",
      "age": 26,
      "createdAt": "2026-12-29T16:45:00.000Z",
      "updatedAt": "2026-12-29T16:46:00.000Z"
    }
  ]
}
```

**Validation Error (`400 Bad Request`):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "name is required and must be a string between 2 and 100 characters",
    "email is required and must be a valid email address",
    "age is required and must be an integer between 1 and 120"
  ]
}
```

**Duplicate Email (`409 Conflict`):**

```json
{
  "success": false,
  "message": "A user with this email already exists"
}
```

---

## Automated CI (GitHub Actions)

Every push or pull request to `main` triggers `.github/workflows/ci.yml`:
1. Checks out the repository.
2. Sets up Node.js `22` with npm caching.
3. Runs `npm ci` for a clean install.
4. Runs `npm test` to verify all 19 tests pass.

View results anytime in the **Actions** tab on GitHub.

---

## Troubleshooting

| Issue | Fix |
| --- | --- |
| `node: command not found` | Install Node.js `18.11+` from https://nodejs.org and restart your terminal. |
| `--watch` is not recognized | Upgrade Node.js to `18.11+`, or run `npm start` instead of `npm run dev`. |
| `EADDRINUSE: address already in use :::3000` | Another process is already using port `3000`. Stop it, or run with a different port (`$env:PORT=4000; npm start`). |
| `Network Error` / CORS in Hoppscotch web | Use the Hoppscotch Desktop App or install the Hoppscotch Browser Extension and switch the interceptor to **Extension**. |
| `Invalid JSON payload` (`400`) | Make sure the request header includes `Content-Type: application/json` and the JSON uses double quotes with no trailing commas. |
| Data resets when the server restarts | Expected — data is currently stored in memory inside `src/data/userData.js`. |

---

## Connecting to MySQL Later

Because controllers call `async` methods in `src/data/userData.js` (`findAll`, `findById`, `findByEmail`, `create`, `update`, `remove`), swapping in a real database is straightforward:
1. Install **MySQL** locally (or use a hosted MySQL instance).
2. Run `sql/schema.sql` to create the `task4_users` database and `users` table.
3. Copy `.env.example` to `.env` and fill in your real MySQL credentials (`.env` is already in `.gitignore`).
4. Install `mysql2` (and `dotenv` if loading `.env`).
5. Replace only the function bodies inside `src/data/userData.js` with SQL queries — your routes, middleware, and controllers stay the same.
