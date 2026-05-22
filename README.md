# University Management System

A simple university management system built with Node.js, Express, and MySQL. The app exposes REST APIs for managing departments, students, professors, courses, and enrollments, and serves a static frontend from `public/`.

## Key Features

- CRUD APIs for:
  - Departments
  - Students
  - Professors
  - Courses
  - Enrollments
- MySQL database with schema initialization and seed data
- Docker Compose support for local development and testing
- Static frontend served from `public/`

## Technology Stack

- Node.js
- Express
- MySQL
- Docker / Docker Compose
- dotenv
- mysql2

## Project Structure

- `server.js` - express server and route registration
- `db.js` - MySQL connection pool
- `routes/` - API routes for each entity
- `public/` - frontend assets
- `db_init.sql` - database schema and seed data
- `compose.yaml` - Docker Compose configuration

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm installed
- Docker and Docker Compose installed (for containerized setup)

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root if you want to override defaults:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=123456
DB_NAME=university
PORT=3000
```

### Run Locally

```bash
npm start
```

Then open `http://localhost:3000`.

### Run in Development Mode

```bash
npm run dev
```

### Run with Docker Compose

```bash
docker compose up --build
```

The application will be available at `http://localhost:3000` and the MySQL service will use the following defaults from `compose.yaml`:

- `DB_HOST=db`
- `DB_USER=root`
- `DB_PASSWORD=123456`
- `DB_NAME=university`

## API Endpoints

The app exposes the following REST endpoints under `/api`.

### Departments

- `GET /api/departments`
- `POST /api/departments`
- `PUT /api/departments/:id`
- `DELETE /api/departments/:id`

### Students

- `GET /api/students`
- `GET /api/students/:id`
- `POST /api/students`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`

### Professors

- `GET /api/professors`
- `GET /api/professors/:id`
- `POST /api/professors`
- `PUT /api/professors/:id`
- `DELETE /api/professors/:id`

### Courses

- `GET /api/courses`
- `GET /api/courses/:id`
- `POST /api/courses`
- `PUT /api/courses/:id`
- `DELETE /api/courses/:id`

### Enrollments

- `GET /api/enrollments`
- `POST /api/enrollments`
- `PUT /api/enrollments/:id`
- `DELETE /api/enrollments/:id`

## Database Schema

The database is defined in `db_init.sql` and includes:

- `departments`
- `students`
- `professors`
- `courses`
- `enrollments`

A sample seed dataset is inserted automatically when Docker starts with `db_init.sql`.

## Notes

- The server serves the frontend from `public/` and routes all non-API requests to `public/index.html`.
- The project uses `mysql2/promise` for async database access.
- `compose.yaml` includes a MySQL healthcheck and volume-backed data persistence.

---


