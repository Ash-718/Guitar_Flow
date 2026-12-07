# GuitarFlow

GuitarFlow is a guitar practice and performance app. Search by song or artist, explore chord fingerings, change a song’s key or capo, customize an arrangement and play along with hands-free scrolling.

## Architecture

The React 19 and TypeScript client runs on Vite. Tailwind CSS, Framer Motion, Lucide React, Space Grotesk and Inter provide its interface. The browser handles the metronome, chord sheet alignment, auto-scroll, full-screen playback, local favourites and practice history.

The Java 21 Spring Boot API verifies Firebase ID tokens, queries MongoDB, transposes and simplifies chords, and stores arrangements as deltas against the original song. The client sends Firebase ID tokens in the Authorization bearer header. Each arrangement belongs to the token’s Firebase UID.

| Directory | Responsibility |
|---|---|
| frontend | React client and Vitest suite |
| spring-backend | Maven project, Java sources, JUnit 5 tests and Dockerfile |
| spring-backend/src/main/java/io/guitarflow | MVC controllers, DTOs, domain models, services, MongoDB repository, configuration, security and exception handling |
| spring-backend/src/main/resources/catalog | Demo catalog for optional non-destructive seeding |
| backend | Retained FastAPI reference implementation and its tests |
| docs | Original HTTP contract, OpenAPI snapshot and migration report |

## Run locally

Install a JDK 21, Node.js 22 and a running MongoDB instance. Set JAVA_HOME to the JDK. Maven Wrapper is included. Run these commands in separate terminals, starting from the repository root.

```sh
cd spring-backend
./mvnw clean verify
java -jar target/guitarflow-api-1.0.0.jar
```

```sh
cd frontend
npm ci
# Create frontend/.env from .env.example on a fresh checkout.
npm run dev -- --port 5173
```

Open [GuitarFlow](http://localhost:5173/). The API serves [Swagger UI](http://localhost:8030/docs), the [OpenAPI document](http://localhost:8030/openapi.json) and a [liveness endpoint](http://localhost:8030/api/health). Use GET /api/songs to check the database connection. Set VITE_API_BASE_URL to http://localhost:8030/api in frontend/.env.

### Server environment

Provide settings as process environment variables. The Java service does not load the Python backend’s .env file.

| Variable | Default or use |
|---|---|
| PORT, BIND_ADDRESS | 8030 and 127.0.0.1 |
| MONGODB_URI, MONGODB_DB_NAME | mongodb://localhost:27017 and guitarflow. Supply credentials through your deployment secret store if needed. |
| CORS_ORIGINS | http://localhost:5173. Supply a comma-separated list of exact browser origins. |
| FIREBASE_PROJECT_ID | Firebase project accepted by the server |
| FIREBASE_SERVICE_ACCOUNT_PATH | Optional filesystem path to a privately mounted service account JSON. Otherwise the SDK uses Google Application Default Credentials. |
| FIREBASE_AUTH_EMULATOR_HOST | Local development only. Use 127.0.0.1:9099 with the Firebase Auth emulator. Leave unset when verifying production tokens. |
| AUTH_DEV_BYPASS | false. Set true only for isolated local development to use the legacy dev-user identity. |
| SEED_CATALOG | false. Set true to insert missing demo songs and chord shapes by string ID. Existing documents are preserved. |

### Firebase

For real accounts, enable email/password authentication in Firebase and supply the web project settings in frontend/.env. The server’s Firebase project must match the frontend project. Keep service account credentials outside the repository and frontend bundle.

For local accounts, start the Firebase Auth emulator against project demo-project on port 9099. Set FIREBASE_PROJECT_ID=demo-project and FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 for Java and VITE_USE_AUTH_EMULATOR=true for Vite. The existing client uses demo-project when real web configuration is absent. Use Firebase CLI import/export options to retain emulator accounts across restarts.

### MongoDB compatibility

The service opens the existing songs, chord_library, users and user_song_versions collections. It retains string document IDs, Firebase ownership fields, BSON timestamps, nested preferences and chord overrides. It ensures the existing title/artist text index, unique Firebase UID index and compound user/song index at startup. Startup requires index permissions. No export, import or collection rename is necessary.

### Docker

From the repository root run `docker compose up --build api` with port 8030 available and an existing MongoDB reachable from Docker. Compose defaults to host.docker.internal:27017 and publishes the API on localhost. Override MONGODB_URI for a private database network or Atlas. Run the frontend with the command above.

For containerized Firebase credentials, mount the service account file read-only using a local Compose override or your deployment secret mechanism. Set FIREBASE_SERVICE_ACCOUNT_PATH to the path **inside the container** readable by UID 10001. The image runs as a non-root user.

## Tests

- Run `./mvnw verify` from spring-backend. The HTTP integration suite uses real MongoDB and an isolated randomly named database, which it drops after the tests. The configured MongoDB user must be able to create and drop that test database. The suite substitutes a Mockito token verifier for deterministic ownership tests.
- Run `npm test` and `npm run build` from frontend.
- To run the reference suite, install backend/requirements-dev.txt in a Python virtual environment and run `python -m pytest` from backend.

## API and rollback

The [route inventory](docs/api-contract.md) and [original OpenAPI specification](docs/fastapi-openapi.json) record the pre-migration contract. The [migration report](docs/migration-report.md) lists verification results and known differences.

For a local rollback, stop the Java service, then run `python -m uvicorn app.main:app --host 127.0.0.1 --port 8030` from backend with its dependencies and original environment configured. Both implementations use the same database and frontend API URL.
