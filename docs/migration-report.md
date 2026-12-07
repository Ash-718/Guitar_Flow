# GuitarFlow Spring Boot migration

The migration branch is `feature/springboot-migration`. The Java service runs on port 8030 and the existing React client runs on port 5173. The FastAPI implementation is available in `backend/` for comparison and rollback.

## Implemented stack

Java 21, Spring Boot 3.5.10, Spring MVC, Spring Data MongoDB, Spring Security, Firebase Admin Java, Jakarta Bean Validation, SpringDoc OpenAPI, Maven Wrapper, JUnit 5, Mockito, Docker and Docker Compose. The frontend continues to use React, TypeScript and Vite with its existing design, browser storage and audio features.

## API and persistence

The pre-migration OpenAPI capture and route inventory cover 14 method/path combinations. Both servers exposed the same combinations. Java supports catalog search and difficulty filtering, both song formats, chord diagrams, transposition, simplification, profile synchronization, preferences, and creation, listing, partial updating and deletion of arrangements. Authentication is stateless. Arrangement updates and deletes include the authenticated UID in the database predicate.

The existing database supplied 11 songs and 31 chord entries. Startup ensures indexes without reseeding the database. An optional seed mode inserts missing catalog IDs. Cross-backend verification used an isolated MongoDB database. Java read a Python-created user and arrangement and updated both. Python read the updates and cleared the capo, and Java returned the cleared value.

## Verification

| Check | Result |
|---|---|
| Java 21 Maven build and JUnit suite | 20 tests passed, including parameterized music theory cases, HTTP validation, authentication, ownership, arrangement CRUD, preferences and real MongoDB access |
| Python reference suite | 94 tests passed. Two stale assertions were updated to check the actual catalog IDs and accept either supported song format |
| React production build and Vitest | Build passed and all 37 tests passed |
| Side-by-side public requests | 44 successful read responses compared, covering every song, all directly addressable chords, search, filtering, catalog lists and health. Generated timestamps on legacy songs without a stored creation date were compared as instants |
| Music theory parity | 35 chord symbols over 25 semitone offsets plus simplification, yielding 910 matching output values |
| URL compatibility | Encoded slash-chord lookup returns the reference 404 JSON response. The chord library list includes those diagrams |
| Firebase | Firebase Admin Java accepted an ID token issued by the official local Auth emulator. The browser completed sign-up, profile sync, saving, reopening a saved arrangement, sign-out and sign-in. Missing and invalid tokens, foreign ownership and pre-sync profile access were tested |
| Frontend workflows | Desktop and mobile navigation, both themes, live search, filters, favourites, play history, chord lookup, editing, simplify, transpose, capo, metronome, auto-scroll, full screen and playback controls passed browser checks |
| Docker | Built a non-root Java runtime image and started the API through Compose on a temporary port. The container queried the existing MongoDB and returned all 11 songs |
| Swagger | The UI and generated OpenAPI document responded successfully |

## Operating notes

- The running local session uses Firebase Auth Emulator with project demo-project and bypass disabled. Production Firebase certificate verification and service-account access require a configured real project and were not exercised here.
- Errors use the existing detail envelope. Validation errors return 422 and carry field locations, messages and types. Framework-specific validation message wording and error type strings can differ. Numeric constraints and validation prevent invalid partial writes.
- The Java API can transpose uncommon enharmonic spellings such as B sharp and C flat. The reference implementation could raise an internal error for those inputs.
- The container uses the configured existing MongoDB. The Compose file does not provision or replace its storage. MongoDB availability and index privileges are required at startup.
- The live application database was used for read verification. Account and arrangement writes for verification used isolated test databases. The frontend redesign and other pre-existing working tree edits were preserved separately from the migration commit.
