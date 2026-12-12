# GuitarFlow

GuitarFlow is a web app for guitar practice. Browse chord charts, inspect chord shapes, change key and capo, save a personal arrangement, and use performance mode with metronome and auto-scroll.

## Prototype notice

This is a prototype, not a production-verified music catalog. Catalog entries are marked **Demo arrangement**. The chord-only demo sheets do not include lyrics and their progressions may be simplified or inaccurate. Do not treat them as official transcriptions. The app does not bundle copyrighted lyrics.

## Stack

- Vite, React, and TypeScript frontend
- Java 21 and Spring Boot API in `spring-backend`
- MongoDB for songs, chord shapes, users, and saved arrangements
- Firebase Authentication for user accounts
- `backend` retains the former FastAPI service for reference; deployments should use the Spring Boot API

## Local setup

You need Node.js 22, JDK 21, and MongoDB. The API reads process environment variables; Spring Boot does not automatically load `.env` files.

### Start the API

Start MongoDB locally, or set `MONGODB_URI` to an Atlas connection string. Copy and edit the backend example:

```sh
cd spring-backend
cp .env.example .env
```

Set `MONGODB_URI`, `CORS_ALLOWED_ORIGINS=http://localhost:5173`, and the Firebase settings. To load the demo catalog into an empty local database, set `SEED_CATALOG=true` for that run. Dev auth remains off unless you explicitly set `AUTH_DEV_BYPASS=true`; use that only on a private local instance.

Load the values into your shell, then start the API:

```sh
set -a
source .env
set +a
./mvnw spring-boot:run
```

The API uses `PORT` (default `8080`) and exposes health at `/api/health`, Swagger UI at `/docs`, and OpenAPI at `/openapi.json`.

### Start the frontend

In another terminal:

```sh
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Set the Firebase Web App fields in `frontend/.env`. For local emulator auth, start Firebase Auth Emulator, set `VITE_USE_AUTH_EMULATOR=true` and `VITE_FIREBASE_AUTH_EMULATOR_URL=http://127.0.0.1:9099`, and set `FIREBASE_PROJECT_ID` plus `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` for the API. Keep the emulator variables unset for real Firebase token verification.

### Environment variables

#### Spring Boot API

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port; defaults to `8080`. Render supplies its own value. |
| `BIND_ADDRESS` | Bind address; Docker sets `0.0.0.0`. |
| `MONGODB_URI` | MongoDB connection URI. Required. |
| `MONGODB_DB_NAME` | Database name; defaults to `guitarflow`. |
| `CORS_ALLOWED_ORIGINS` | Comma-separated exact frontend origins. Required. |
| `FIREBASE_PROJECT_ID` | Firebase project used to verify ID tokens. |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | Path to a private Firebase Admin service-account file. |
| `FIREBASE_AUTH_EMULATOR_HOST` | Local development only, for example `127.0.0.1:9099`; leave unset in production. |
| `AUTH_DEV_BYPASS` | Defaults to `false`; only explicitly set `true` on isolated local development. |
| `SEED_CATALOG` | Defaults to `false`; set `true` only when intentionally inserting missing demo catalog rows. |

#### Vite frontend

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API base URL, including `/api`. |
| `VITE_FIREBASE_API_KEY` | Firebase Web App API key. This public client setting is bundled into the browser build. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Web App auth domain. |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID. |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID. |
| `VITE_USE_AUTH_EMULATOR` | Set `true` only for local emulator development. |
| `VITE_FIREBASE_AUTH_EMULATOR_URL` | Emulator address; required when emulator mode is enabled. |
| `VITE_FEEDBACK_URL` | Feedback destination shown in the app footer. |
| `VITE_SEED_DEMO_FAVOURITES` | Optional local emulator demo behavior; keep `false` for production. |

All `VITE_*` variables are public frontend build settings, not server secrets. Never put Firebase Admin credentials in the frontend.

## Public deployment

The repository includes `frontend/vercel.json` for Vite SPA route refreshes and `render.yaml` for the Docker-based Spring API. Configure service secrets in the hosting dashboards, not in Git.

### MongoDB Atlas

1. Create an Atlas free-tier cluster and a database user.
2. Add the API host to the Atlas network access list.
3. Copy the application connection string and replace its username, password, and database as needed.

### Render API

1. Create a Render Blueprint from this repository and the `deploy-prep` branch, or create a Docker Web Service manually.
2. The API service uses `spring-backend/Dockerfile`; set health check path to `/api/health`.
3. Set `MONGODB_URI`, `CORS_ALLOWED_ORIGINS`, `FIREBASE_PROJECT_ID`, and `FIREBASE_SERVICE_ACCOUNT_PATH`. Upload the Firebase Admin JSON as a Render secret file and set its mounted path, such as `/etc/secrets/firebase-service-account.json`.
4. Keep `AUTH_DEV_BYPASS=false`, `SEED_CATALOG=false`, and `FIREBASE_AUTH_EMULATOR_HOST` unset. Render provides `PORT`; the API binds to `0.0.0.0`.

### Vercel frontend

1. Import this repository as a Vercel project and set the project root to `frontend`.
2. Use build command `npm run build` and output directory `dist` (also defined in `frontend/vercel.json`).
3. Set `VITE_API_BASE_URL` to `https://<your-render-service>.onrender.com/api` and set the four Firebase Web App variables plus `VITE_USE_AUTH_EMULATOR=false`.
4. Set `VITE_FEEDBACK_URL` to the repository’s issue or discussion page.
5. Add the deployed Vercel domain to Firebase Authentication’s authorized domains.
6. Set Render’s `CORS_ALLOWED_ORIGINS` to the exact Vercel origin, for example `https://<your-project>.vercel.app` (no trailing slash).

To seed a fresh Atlas database with the demo catalog, explicitly set `SEED_CATALOG=true` for an initial API start, then return it to `false`. Seeding only inserts missing catalog IDs and preserves existing records.

## Verification

From the repository root:

```sh
cd frontend && npm ci && npm run build
cd ../spring-backend && ./mvnw clean verify
```

The Spring integration tests use a real MongoDB instance and create/drop an isolated test database. The configured test database user must be allowed to create and drop databases.

## Repository map

- `frontend`: Vite client
- `spring-backend`: deployment API and tests
- `spring-backend/src/main/resources/catalog`: optional demo catalog seed data
- `backend`: legacy FastAPI reference service
- `docs`: API contract and migration notes
