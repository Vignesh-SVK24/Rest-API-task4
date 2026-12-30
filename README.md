# Task 4 — User CRUD REST API

A clean, beginner-friendly REST API built with **Node.js** and **Express** for managing users (`name`, `email`, `age`).

Data access is isolated inside `src/data/userData.js` using `async` functions so it can be swapped from in-memory storage to **MySQL** later without rewriting the controllers or routes.

## Project Structure

```text
task-4-user-api/
├── server.js                      # Starts the HTTP server on PORT (default 3000)
├── package.json
├── .gitignore
├── .env.example                   # Template environment variables for MySQL
├── postman_collection.json        # Ready-to-import Postman requests
├── requests.http                  # One-click requests for VS Code REST Client
├── README.md
├── .github/
│   └── workflows/
│       └── ci.yml                 # Runs npm test automatically on push/PR
├── sql/
│   └── schema.sql                 # Starter MySQL database & users table schema
├── src/
│   ├── app.js                     # Configures Express app, routes, and error handlers
│   ├── routes/
│   │   └── userRoutes.js          # Maps /api/users URLs to middleware & controllers
│   ├── controllers/
│   │   └── userController.js      # Request/response logic for User CRUD
│   ├── middleware/
│   │   ├── validateUser.js        # Validates :id and request body fields
│   │   └── errorHandler.js        # 404 handler and global error handler
│   └── data/
│       └── userData.js            # Data access layer (in-memory now, MySQL-ready)
└── tests/
    └── users.test.js              # Automated integration tests (node:test)
```

## Requirements

- Node.js 18.11+ (tested on Node.js `v24.13.1`)
- npm (tested on `11.8.0`)

## Setup & Commands

```powershell
# Install dependencies
npm install

# Run in development mode (auto-restarts on save)
npm run dev

# Run in production mode
npm start

# Run automated tests
npm test
```

The server runs at `http://localhost:3000` (or the value of `process.env.PORT`).

## API Endpoints

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/` | Health check | `200 OK` |
| `GET` | `/api/users` | Get all users (supports optional `?search=&page=&limit=`) | `200 OK` |
| `GET` | `/api/users/:id` | Get a single user by ID | `200 OK` |
| `POST` | `/api/users` | Create a new user | `201 Created` |
| `PUT` | `/api/users/:id` | Replace all fields of an existing user | `200 OK` |
| `PATCH` | `/api/users/:id` | Partially update one or more fields of a user | `200 OK` |
| `DELETE` | `/api/users/:id` | Delete a user | `200 OK` |

### Validation Rules
- `name`: required string, 2–100 characters (trimmed)
- `email`: required valid email string (trimmed, lowercased, must be unique)
- `age`: required integer number between `1` and `120`
- `:id`: positive integer

### Error Status Codes
- `400 Bad Request` — Invalid `:id`, validation failure, or malformed JSON body
- `404 Not Found` — User not found or unknown route
- `409 Conflict` — Email already belongs to another user
- `500 Internal Server Error` — Unexpected server error

### Sample Request Body (`POST` / `PUT`)

```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "age": 24
}
```

### Sample Response (`POST /api/users` — `201 Created`)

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

## Testing in Postman

1. Start the server with `npm run dev`.
2. In Postman, click **Import** and select `postman_collection.json`.
3. Run the requests in this order:
   1. **Health Check** (`GET /`)
   2. **Create User** (`POST /api/users`)
   3. **Get All Users** (`GET /api/users`)
   4. **Get User By ID** (`GET /api/users/1`)
   5. **Update User** (`PUT /api/users/1`)
   6. **Delete User** (`DELETE /api/users/1`)

## Ready for MySQL Later

Controllers call `async` methods in `src/data/userData.js` (`findAll`, `findById`, `findByEmail`, `create`, `update`, `remove`). To connect MySQL later:
1. Run `sql/schema.sql` in MySQL to create the `task4_users` database and `users` table.
2. Copy `.env.example` to `.env` and fill in your real MySQL credentials.
3. Install `mysql2` (and `dotenv` if using `.env`).
4. Replace the body of the functions in `src/data/userData.js` with SQL queries. Your routes, middleware, and controllers stay the same.

## GitHub Repository

- **Repo:** https://github.com/Vignesh-SVK24/Rest-API-task4

To clone and run locally:

```powershell
git clone https://github.com/Vignesh-SVK24/Rest-API-task4.git
cd Rest-API-task4
npm install
npm run dev
```
