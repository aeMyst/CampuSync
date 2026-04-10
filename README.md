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

| Service      | URL                   |
| ------------ | --------------------- |
| Frontend     | http://localhost:5173 |
| Backend API  | http://localhost:8080 |
| SeaweedFS UI | http://localhost:9333 |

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

| Variable                     | Description                                                                     | Example value                         |
| ---------------------------- | ------------------------------------------------------------------------------- | ------------------------------------- |
| `POSTGRES_DB`                | Name of the PostgreSQL database                                                 | `campusync`                           |
| `POSTGRES_USER`              | PostgreSQL superuser username                                                   | `admin`                               |
| `POSTGRES_PASSWORD`          | PostgreSQL superuser password                                                   | _(see Password Strategy below)_       |
| `SPRING_DATASOURCE_URL`      | JDBC connection URL — must match `POSTGRES_DB` and service name                 | `jdbc:postgresql://db:5432/campusync` |
| `SPRING_DATASOURCE_USERNAME` | Must match `POSTGRES_USER`                                                      | `admin`                               |
| `SPRING_DATASOURCE_PASSWORD` | Must match `POSTGRES_PASSWORD`                                                  | _(see Password Strategy below)_       |
| `JWT_SECRET`                 | Secret key used to sign JWT tokens (min. 32 bytes, base64)                      | _(see Password Strategy below)_       |
| `JWT_EXPIRATION_MS`          | JWT token lifetime in milliseconds                                              | `86400000` (24 hours)                 |
| `CORS_ALLOWED_ORIGINS`       | Comma-separated list of allowed frontend origins                                | `http://localhost:5173`               |
| `MAIL_USERNAME`              | Gmail address used to send transactional emails                                 | `you@gmail.com`                       |
| `MAIL_PASSWORD`              | Gmail App Password (16 characters, no spaces)                                   | `abcd efgh ijkl mnop`                 |
| `MAIL_FROM`                  | Display "from" address (defaults to `MAIL_USERNAME` if blank)                   | `you@gmail.com`                       |
| `BYPASS_EMAIL_FEATURE`       | Skip OTP gates in dev when SMTP is unavailable — **never `true` in production** | `false`                               |

> `SPRING_DATASOURCE_URL` uses `db` as the hostname because that is the Docker Compose service name for PostgreSQL. Do not change this unless you rename the service.

---

## Gmail SMTP Setup

CampuSync sends transactional emails (OTP verification, account creation, university approval) via Gmail SMTP. Email is **optional** — if `MAIL_USERNAME` is left blank, the application starts normally and logs what it would have sent instead.

### 1. Enable 2-Step Verification on your Google account

Gmail App Passwords require 2-Step Verification to be active:

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Under **"How you sign in to Google"**, enable **2-Step Verification**.

### 2. Generate an App Password

App Passwords let the application authenticate without using your real account password and without needing OAuth:

1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Under **"App name"**, enter something like `CampuSync`.
3. Click **Create**.
4. Copy the 16-character password shown (e.g. `abcd efgh ijkl mnop`).

> **Important:** You will only see the App Password once. Save it immediately.

### 3. Add the credentials to your `.env`

```dotenv
MAIL_USERNAME=you@gmail.com
MAIL_PASSWORD=abcdefghijklmnop
MAIL_FROM=you@gmail.com
```

- `MAIL_PASSWORD` is the App Password, **not** your Gmail login password.
- `MAIL_FROM` is optional — it defaults to `MAIL_USERNAME` if left blank.

### 4. Rebuild the backend

After editing `.env`, rebuild the backend container so it picks up the new variables:

```bash
docker compose up -d --build --force-recreate backend
```

### Disabling email (development)

Leave `MAIL_USERNAME` empty (or omit it entirely) to disable sending. The application will log a warning on startup and skip all email delivery silently:

```dotenv
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM=
```

---

## Development: Bypassing Email Verification

When `MAIL_USERNAME` is blank the application silently skips email delivery, but the **OTP gates remain active** — meaning registration still stops at the `/verify-email` page waiting for a code that was never sent. `BYPASS_EMAIL_FEATURE` removes those gates so you can develop and test the full post-registration flow without any SMTP setup.

Set it in your `.env`:

```dotenv
BYPASS_EMAIL_FEATURE=true
```

> This variable defaults to `false` and does not need to be defined at all for normal operation.

### What changes when `BYPASS_EMAIL_FEATURE=true`

| Flow                                 | Normal behaviour                                                                                 | Bypass behaviour                                                                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| **User registration**                | Returns a `verificationId`; user must submit the emailed OTP at `/verify-email` to receive a JWT | Account is marked `VERIFIED` immediately; the API returns a JWT directly and the browser redirects straight to the app — no OTP step |
| **Login with an unverified account** | Returns `403 EMAIL_NOT_VERIFIED`                                                                 | Login succeeds — useful for accounts seeded directly into the database                                                               |
| **Email OTP page** (`/verify-email`) | Validates the submitted code against the stored SHA-256 hash                                     | Accepts any code — safety net if a stale tab navigates to the page while bypass is on                                                |
| **University wizard OTP step**       | Validates the submitted code                                                                     | Accepts any 6-digit input; the 3-step wizard UI is otherwise unchanged                                                               |
| **Forgot password**                  | Reset link is emailed; API response contains only a generic message                              | Reset link is included in the API response body and logged at `INFO` level on the backend so it can be accessed without an inbox     |

### Backend startup warning

Whenever `BYPASS_EMAIL_FEATURE=true` is detected, the backend logs a `WARN` at startup:

```
WARN  c.c.b.config.AppProperties - BYPASS_EMAIL_FEATURE is enabled — not recommended for production.
```

This makes it easy to catch an accidental `true` value if the flag leaks into a non-development environment.

### Example `.env` for development without SMTP

```dotenv
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM=
BYPASS_EMAIL_FEATURE=true
```

---

## Password Strategy

**Never commit real credentials.** The `.env` file is listed in `.gitignore`. The `.env.example` file uses `changeme` as a placeholder — replace all of these before running the application.

### POSTGRES_PASSWORD / SPRING_DATASOURCE_PASSWORD

Use a strong, randomly generated password. A simple way to generate one:

```bash
openssl rand -base64 24
```

Both `POSTGRES_PASSWORD` and `SPRING_DATASOURCE_PASSWORD` must be set to the **same value**.

### JWT_SECRET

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

# Gmail SMTP (leave blank to disable email)
MAIL_USERNAME=you@gmail.com
MAIL_PASSWORD=abcdefghijklmnop
MAIL_FROM=you@gmail.com
```

---

## Database Seeding

The `seed/` directory contains Python scripts that truncate all application tables, clear SeaweedFS media storage, and insert a realistic two-university development dataset: 47 users (University of Alberta and University of British Columbia), 2 student unions, 10 clubs, 14 tags, 26 posts (including 10 event posts), 37 reactions, 20 comments, 24 activity log entries, and per-user personal calendars populated with one-off events and semester-wide recurring class schedules.

> ⚠️ **This wipes all existing data.**

### Prerequisites

- Python 3.8+, pip
- A running PostgreSQL instance:
  ```bash
  docker compose up db -d
  ```
- A valid `.env` file at the repo root containing at minimum:
  ```dotenv
  POSTGRES_DB=campusync
  POSTGRES_USER=admin
  POSTGRES_PASSWORD=<your-password>
  ```
- _(Optional)_ A running SeaweedFS filer at `http://localhost:8888` to upload club logos, banners, post photos, and user avatars. The script continues without it but skips media uploads.

### How to run

```bash
cd seed
pip install -r requirements.txt
python seed.py
```

Expected output:

```
Connecting to database...
SeaweedFS /uploads cleared (or did not exist).
Truncated all tables.
[UA] Inserted 40 users.
[UA] Inserted university.
[UA] Inserted student union.
[UA] Inserted 3 SU memberships.
[UA] Inserted 5 clubs.
[UA] Inserted 23 club memberships.
[UA] Inserted 7 tags.
[UA] Inserted 6 club tags.
[UA] Inserted 13 posts.
[UA] Inserted 26 post tags.
[UA] Inserted 21 post reactions.
[UA] Inserted 11 post comments.
[UA] Inserted 40 calendars.
[UA] Inserted <N> calendar events (<M> recurring).
[UA] Inserted 12 activity log entries.
[UBC] Inserted 7 users.
[UBC] Inserted university.
[UBC] Inserted student union.
[UBC] Inserted 3 SU memberships.
[UBC] Inserted 5 clubs.
[UBC] Inserted 9 club memberships.
[UBC] Inserted 7 tags.
[UBC] Inserted 6 club tags.
[UBC] Inserted 13 posts.
[UBC] Inserted 20 post tags.
[UBC] Inserted 16 post reactions.
[UBC] Inserted 9 post comments.
[UBC] Inserted 7 calendars.
[UBC] Inserted <N> calendar events (<M> recurring).
[UBC] Inserted 12 activity log entries.

Seeding complete.

Uploading media via backend API...
```

> Calendar event counts (`<N>`) vary by seed date: recurring class schedules are expanded week-by-week across a 17-week semester window, generating hundreds of individual rows per user.

### Overriding the DB host

By default the script connects to `localhost:5432` (the port-forwarded Docker container). Override with environment variables if needed:

```bash
DB_HOST=myhost DB_PORT=5433 python seed.py
```

### Reference

See [`seed/SEED_DATA.md`](seed/SEED_DATA.md) for the full list of seeded entities, login credentials (dev only), and relationships.

---

## Database Schema and Migrations

CampuSync uses [Liquibase](https://www.liquibase.org/) for database schema management. All table definitions and structural changes are stored as versioned YAML changesets under `backend/src/main/resources/db/changelog/`.

### How migrations are applied

Liquibase runs **automatically** when the Spring Boot application starts. No manual SQL execution is required. The application is configured in `application.yaml`:

```yaml
spring:
  liquibase:
    enabled: true
    change-log: classpath:db/changelog/db.changelog-master.yaml
```

The master changelog (`db.changelog-master.yaml`) includes each changeset file in order. On startup, Liquibase compares the changesets against the `databasechangelog` tracking table in PostgreSQL and applies any that have not yet been run.

When you run:

```bash
docker compose up --build
```

the full sequence is:

1. PostgreSQL starts and passes its health check.
2. The Spring Boot backend starts and connects to the database.
3. Liquibase applies all pending changesets in order (001 → 040).
4. Hibernate validates the schema (`ddl-auto: validate`) and the application begins serving requests.

### Schema overview

Changesets live in `backend/src/main/resources/db/changelog/changes/` and create the following tables:

| Changeset file(s)                                               | Table(s) created / altered                                                              |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `001-init.yaml`                                                 | `test_table` (bootstrap/health-check table)                                             |
| `002-user.yaml` → `004-user-role.yaml`                          | `users` (UUID PK, email, hashed password, role)                                         |
| `005-universities.yaml` → `006-university-email-domain.yaml`    | `universities` (name, email domain, approval status)                                    |
| `005-calendar-table.yaml` → `008-user-calendar-recurrence.yaml` | `user_calendar`, `user_calendar_event` (ICS data, recurrence fields)                    |
| `009-university-deny-reason.yaml`                               | Adds `deny_reason` to `universities`                                                    |
| `010-su-table.yaml` → `012-su-status.yaml`                      | `student_unions` (with `status`), `student_unions_memberships`                          |
| `013-club-table.yaml` → `014-club-memberships.yaml`             | `clubs` (FK → `student_unions`, `users`), `club_memberships`                            |
| `015-user-profile-picture.yaml`                                 | Adds `avatar_url`, `avatar_path` to `users`                                             |
| `016-posts.yaml` → `019-post-tags.yaml`                         | `posts`, `post_photos`, `post_comments`, `tags`, `post_tags`                            |
| `020-post-reactions.yaml`                                       | `post_reactions` (emoji reactions on posts)                                             |
| `021-club-links.yaml`                                           | Adds `discord_url`, `instagram_url`, `linkedin_url`, `external_url` to `clubs`          |
| `022-post-event-date.yaml`                                      | Adds `event_date` to `posts`                                                            |
| `023-su-links.yaml`                                             | Adds `discord_url`, `instagram_url`, `linkedin_url`, `external_url` to `student_unions` |
| `024-calendar-event-color.yaml`                                 | Adds `color` to `user_calendar_event`                                                   |
| `025-university-verifications.yaml`                             | `university_verifications` (OTP codes for email domain verification wizard)             |
| `026-user-email-verifications.yaml`                             | `user_email_verifications` (OTP codes for account email verification)                   |
| `027-user-verification-status.yaml`                             | Adds `verification_status` to `users`                                                   |
| `028-post-event-dates.yaml`                                     | Adds `event_start_at`, `event_end_at` to `posts`                                        |
| `029-post-location.yaml`                                        | Adds `location` to `posts`                                                              |
| `030-fix-event-timestamp-types.yaml`                            | Fixes `event_start_at` / `event_end_at` column types on `posts`                         |
| `031-club-acronym.yaml`                                         | Adds `acronym` to `clubs`                                                               |
| `031-post-rsvps.yaml`                                           | `post_rsvps` (event RSVP join table)                                                    |
| `032-club-tags.yaml`                                            | `club_tags` (club ↔ tag join table)                                                     |
| `032-post-max-attendees.yaml`                                   | Adds `max_attendees` to `posts`                                                         |
| `033-club-logo.yaml`                                            | Adds `logo_url`, `logo_path` to `clubs`                                                 |
| `034-drop-calendar-event-post-id.yaml`                          | Drops unused `post_id` column from `user_calendar_event`                                |
| `034-university-color.yaml`                                     | Adds `color` to `universities` and `university_verifications`                           |
| `035-university-requested-at.yaml`                              | Adds `requested_at` to `universities`                                                   |
| `036-activity-log.yaml`                                         | `activity_log` (audit trail for club/university/SU lifecycle events)                    |
| `037-canada-holidays.yaml`                                      | `canada_holiday`, `holiday_sync_log` (public holiday data for the calendar)             |
| `038-password-reset-tokens.yaml`                                | `password_reset_tokens`                                                                 |
| `039-club-banner.yaml`                                          | Adds `banner_url`, `banner_path` to `clubs`                                             |
| `040-su-contact-emails.yaml`                                    | Adds `primary_email`, `contact_email` to `student_unions`                               |

Key relationships:

- Each `user` belongs to zero or one `university` (verified via email domain).
- Each `club` belongs to a `student_union` and has an owning `user` (`requested_user_id`).
- `club_memberships` and `student_union_memberships` are join tables linking users to clubs/SUs.
- `posts` are owned by either a `club` or `student_union` (polymorphic via `owner_type`/`owner_id`). `post_comments`, `post_reactions`, and `post_tags` all reference `posts`.
- `tags` are global labels; `post_tags` is the join table linking tags to posts.

### Running migrations manually (outside Docker)

If you want to apply migrations against a local or remote PostgreSQL instance without running the full Docker stack, start the backend with your datasource variables set:

```bash
cd backend
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/campusync \
SPRING_DATASOURCE_USERNAME=admin \
SPRING_DATASOURCE_PASSWORD=<your-password> \
JWT_SECRET=<any-32-char-string> \
./mvnw spring-boot:run
```

Liquibase will apply all pending changesets on startup and exit the migration phase before the HTTP server begins accepting requests.

### Adding a new migration

1. Create a new YAML file in `backend/src/main/resources/db/changelog/changes/` following the naming convention `NNN-description.yaml`.
2. Add the file as a new `- include:` entry at the bottom of `db.changelog-master.yaml`.
3. Restart the application — Liquibase will detect and apply the new changeset automatically.

> **Never edit an existing changeset** that has already been applied. Liquibase checksums each changeset; modifying one will cause a `ValidationFailedError` on the next startup.

---

## Project Structure

```
.
├── backend/        # Spring Boot (Java) REST API
├── frontend/       # React + TypeScript (Vite)
├── seed/           # Database seed script (Python)
├── docker-compose.yml
└── .env.example
```
