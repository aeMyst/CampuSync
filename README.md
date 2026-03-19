# CampuSync

CampuSync is a campus club and event management platform. Students can discover clubs, RSVP to events, and manage personal calendars. Club executives manage memberships and events, while admins oversee the full platform.

---

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (v24+)
- [Docker Compose](https://docs.docker.com/compose/) (v2.20+ — included with Docker Desktop)
- Git

---

## Local Setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd seng513-202601-pg-3
```

### 2. Create your `.env` file

Copy the provided example and fill in your own values:

```bash
cp .env.example .env
```

Then open `.env` and replace every `changeme` value (see [Environment Variables](#environment-variables) below).

### 3. Start the application

```bash
docker compose up --build
```

Docker Compose will:
- Build the Spring Boot backend and React frontend images
- Start a PostgreSQL database and wait for it to be healthy before launching the backend
- Start SeaweedFS (master, volume, and filer nodes) for file storage
- Apply all Liquibase database migrations automatically on first run

### 4. Access the services

| Service       | URL                       |
|---------------|---------------------------|
| Frontend      | http://localhost:5173     |
| Backend API   | http://localhost:8080     |
| SeaweedFS UI  | http://localhost:9333     |

### 5. Stop the application

```bash
docker compose down
```

To also remove all persistent volumes (wipes the database):

```bash
docker compose down -v
```

---

## Environment Variables

All variables are loaded from a `.env` file in the project root. Docker Compose and Spring Boot both read from this file automatically.

| Variable                     | Description                                                     | Example value                         |
|------------------------------|-----------------------------------------------------------------|---------------------------------------|
| `POSTGRES_DB`                | Name of the PostgreSQL database                                 | `campusync`                           |
| `POSTGRES_USER`              | PostgreSQL superuser username                                   | `admin`                               |
| `POSTGRES_PASSWORD`          | PostgreSQL superuser password                                   | *(see Password Strategy below)*       |
| `SPRING_DATASOURCE_URL`      | JDBC connection URL — must match `POSTGRES_DB` and service name | `jdbc:postgresql://db:5432/campusync` |
| `SPRING_DATASOURCE_USERNAME` | Must match `POSTGRES_USER`                                      | `admin`                               |
| `SPRING_DATASOURCE_PASSWORD` | Must match `POSTGRES_PASSWORD`                                  | *(see Password Strategy below)*       |
| `JWT_SECRET`                 | Secret key used to sign JWT tokens (min. 32 bytes, base64)      | *(see Password Strategy below)*       |
| `JWT_EXPIRATION_MS`          | JWT token lifetime in milliseconds                              | `86400000` (24 hours)                 |
| `CORS_ALLOWED_ORIGINS`       | Comma-separated list of allowed frontend origins                | `http://localhost:5173`               |

> `SPRING_DATASOURCE_URL` uses `db` as the hostname because that is the Docker Compose service name for PostgreSQL. Do not change this unless you rename the service.

---

## Password Strategy

**Never commit real credentials.** The `.env` file is listed in `.gitignore`. The `.env.example` file uses `changeme` as a placeholder — replace all of these before running the application.

### POSTGRES\_PASSWORD / SPRING\_DATASOURCE\_PASSWORD

Use a strong, randomly generated password. A simple way to generate one:

```bash
openssl rand -base64 24
```

Both `POSTGRES_PASSWORD` and `SPRING_DATASOURCE_PASSWORD` must be set to the **same value**.

### JWT\_SECRET

The JWT secret must be a long random string (at minimum 32 characters; 48+ bytes recommended). Generate one with:

```bash
openssl rand -base64 48
```

Paste the output directly as the value — no quotes needed in `.env`.

### Example `.env` (development only)

```dotenv
# PostgreSQL
POSTGRES_DB=campusync
POSTGRES_USER=admin
POSTGRES_PASSWORD=Rw3kP9mXvQ2nLzYs

# Spring Boot datasource
SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/campusync
SPRING_DATASOURCE_USERNAME=admin
SPRING_DATASOURCE_PASSWORD=Rw3kP9mXvQ2nLzYs

# JWT
JWT_SECRET=T8vN2pKqLmXrZwYsBdCeGhJuAoFiElDnMtQsVcRyUwPj
JWT_EXPIRATION_MS=86400000

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

---

## Project Structure

```
.
├── backend/        # Spring Boot (Java) REST API
├── frontend/       # React + TypeScript (Vite)
├── docker-compose.yml
└── .env.example
```
