# Redis Course Management API

A backend course management REST API built with **Node.js, TypeScript, Express, PostgreSQL, and Redis**.

This project demonstrates how Redis can improve backend performance through caching and protect APIs through rate limiting.

## Features

- Course CRUD operations (Create, Read, Update, Delete).
- PostgreSQL for persistent data storage.
- Redis caching using the cache-aside pattern.
- Individual course and course-list caching.
- Cache expiration using TTL.
- Cache invalidation after database updates.
- IP-based rate limiting using Redis counters.
- Input validation and HTTP error handling.
- TypeScript implementation.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| TypeScript | Programming language |
| Express.js | REST API framework |
| PostgreSQL | Relational database |
| Redis | Caching and rate limiting |
| pg | PostgreSQL client |
| redis | Redis client |

## Architecture

Client → Express API → Rate Limiter → Courses Router

The API uses:

- **PostgreSQL:** Stores course data permanently.
- **Redis:** Stores temporary cached responses and rate-limit counters.
- **Express:** Handles HTTP requests and routes.

## API Endpoints

Base URL: `http://localhost:4005`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/courses` | Create a course |
| GET | `/courses` | Get all courses |
| GET | `/courses/:id` | Get one course |
| PUT | `/courses/:id` | Update a course |
| DELETE | `/courses/:id` | Delete a course |

## Caching Strategy

The API uses the cache-aside pattern.

1. The application checks Redis for the requested data.
2. If the data exists, Redis returns it (cache HIT).
3. If it does not exist, the application retrieves it from PostgreSQL (cache MISS).
4. The result is stored in Redis with a 60-second expiration.

Cache keys:

- `courses:all`
- `course:<id>`

When a course is created, updated, or deleted, the relevant cached data is invalidated.

The API also returns an `X-Cache` response header indicating `HIT` or `MISS` for cached GET requests.

## Rate Limiting

The API uses Redis counters to limit requests.

- Maximum requests: 5
- Time window: 60 seconds
- Counter expiration: 60 seconds
- HTTP status when the limit is exceeded: `429 Too Many Requests`

## Getting Started

### Prerequisites

- Node.js
- npm
- Docker
- PostgreSQL
- Redis

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd YOUR_PROJECT_FOLDER
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Update `.env` with your local database credentials and connection settings.

### 4. Start PostgreSQL and Redis

Make sure both services are running and accessible using the configuration in `.env`.

### 5. Create the database table

Connect to your PostgreSQL database and execute:

```sql
CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    department VARCHAR(150) NOT NULL,
    description TEXT NOT NULL
);
```

### 6. Start the development server

```bash
npm run dev
```

The API runs at:

`http://localhost:4005`

### 7. Build the project

```bash
npm run build
```

### 8. Run the production build

```bash
npm start
```

## Testing

Use curl, Postman, or another HTTP client to test the API.

Example:

```bash
curl -i http://localhost:4005/courses
```

Check the `X-Cache` header to observe cache hits and misses.

## Learning Outcomes

Through this project, I practiced:

- Integrating Redis with a Node.js backend.
- Implementing cache-aside caching.
- Managing cache expiration and invalidation.
- Using Redis atomic counters.
- Implementing API rate limiting.
- Connecting an Express API to PostgreSQL.
- Managing application configuration using environment variables.

## Future Improvements

- Automated API tests.
- Docker Compose for application infrastructure.
- More advanced rate-limiting algorithms.
- Improved cache consistency and concurrency handling.
- API documentation with Swagger/OpenAPI.

---

**Author:** Your Name  
**Project:** Redis Course Management API