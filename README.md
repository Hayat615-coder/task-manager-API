# Task Manager API

A REST API for managing projects and tasks, built with Express 5 and Node.js ES modules. Data is stored in a local JSON file and survives server restarts.

## Requirements

- Node.js 20.6 or newer
- pnpm

## Setup

Install dependencies:

```powers
pnpm install
```

Create a `.env` file in the project root:

```text
PORT=3000
API_KEY=s3cret
DATA_FILE=data/db.json
```

Start the development server:

```powers
pnpm dev
```

The API will be available at `http://localhost:3000`.

## Data Storage

Database data is loaded from `data/db.json` when the server starts. Every data-changing request saves the database using a temporary file before renaming it to `db.json`.

Delete `data/db.json` to start with an empty database.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/projects` | List projects |
| POST | `/projects` | Create a project |
| GET | `/projects/:projectId` | Get a project and task counts |
| PATCH | `/projects/:projectId` | Rename a project |
| DELETE | `/projects/:projectId` | Delete a project |
| GET | `/projects/:projectId/tasks` | List and filter a project's tasks |
| POST | `/projects/:projectId/tasks` | Create a task in a project |
| GET | `/tasks` | List and filter all tasks |
| GET | `/tasks/:taskId` | Get a task |
| PATCH | `/tasks/:taskId` | Update a task or move it through the workflow |
| DELETE | `/tasks/:taskId` | Delete a task |
| GET | `/stats` | Get project and task statistics |

Delete endpoints require an API key:

```text
x-api-key: s3cret
```

## Project Examples

Create a project:

```powers
curl -X POST http://localhost:3000/projects ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Website\"}"
```

Rename a project:

```powers
curl -X PATCH http://localhost:3000/projects/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Website Redesign\"}"
```

Force-delete a project and its tasks:

```powers
curl -X DELETE "http://localhost:3000/projects/1?force=true" ^
  -H "x-api-key: s3cret"
```

## Task Examples

Create a task:

```powers
curl -X POST http://localhost:3000/projects/1/tasks ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Design the home page\",\"priority\":\"high\",\"dueDate\":\"2026-12-31\",\"tags\":[\"Design\",\"UI\"]}"
```

Move a task through the workflow:

```powers
curl -X PATCH http://localhost:3000/tasks/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"status\":\"in_progress\"}"

curl -X PATCH http://localhost:3000/tasks/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"status\":\"done\"}"
```

Delete a task:

```powers
curl -X DELETE http://localhost:3000/tasks/1 ^
  -H "x-api-key: s3cret"
```

## Task Query Parameters

| Parameter | Accepted values |
|---|---|
| `status` | `open`, `in_progress`, `done` |
| `priority` | `low`, `medium`, `high` |
| `tag` | One tag |
| `overdue` | `true` |
| `q` | Text search in the task title |
| `sort` | `createdAt`, `dueDate`, `priority`; prefix with `-` to reverse |
| `page` | Whole number starting at 1; default `1` |
| `limit` | Whole number from 1 to 50; default `10` |

Example:

```text
GET /tasks?status=open&priority=high&sort=-priority&limit=5&page=1
```

Both `/tasks` and `/projects/:projectId/tasks` support these query parameters.

## Task Rules

- A task title must contain 3 to 100 characters.
- Priority is `low`, `medium`, or `high`.
- `dueDate` must be a real `YYYY-MM-DD` date or `null`.
- Tags are arrays of at most five cleaned values.
- Tags are trimmed, lowercased, and deduplicated.
- Status can move `open -> in_progress -> done`.
- Returning a task to `open` or `in_progress` clears `completedAt`.
- `open -> done` is not allowed.

## Validation and Errors

Validation returns HTTP 400 with every problem found:

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "title",
      "message": "title must be 3 to 100 characters"
    }
  ]
}
```

Common status codes:

- `200` Success
- `201` Created
- `204` Deleted
- `400` Invalid request or query
- `401` Missing or invalid API key
- `404` Resource or route not found
- `409` Request conflicts with a resource rule
- `500` Internal server error

Every response that passes through the error middleware includes the request ID when available.
