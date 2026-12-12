# GuitarFlow HTTP contract before migration

The accompanying [OpenAPI snapshot](fastapi-openapi.json) records every method, path, parameter, JSON field, alias, nullable value, default and response schema from the running FastAPI application. MongoDB stores string IDs as `_id`. HTTP responses expose `id`. Timestamps use ISO 8601.

| Method and path | Behavior |
|---|---|
| GET /api/health | 200 with status ok, independent of database |
| GET /api/songs | Up to 200 summaries sorted by title. Literal case-insensitive title/artist substring search, optional beginner/intermediate/advanced difficulty |
| GET /api/songs/{song_id} | Full sheet, including bracket content or structured sections. 404 for missing song |
| GET /api/chords | Up to 500 chord entries sorted by name |
| GET /api/chords/{name} | Lookup by string ID, 404 for missing shape |
| POST /api/transpose | Preserve order, spelling preference, slash bass and unparseable custom symbols |
| POST /api/simplify | Ordered original and nullable simplified chord pairs |
| GET /api/songs/{song_id}/versions | Authenticated UID’s arrangements, oldest first, limit 200 |
| POST /api/songs/{song_id}/versions | Create a UUID arrangement delta, 201. Missing song returns 404 |
| PUT /api/versions/{version_id} | Partial update of supplied fields. Explicit null clears capo. 200, 403 for another owner, 404 for unknown ID |
| DELETE /api/versions/{version_id} | 204 empty response, same ownership and missing-ID checks |
| POST /api/users/sync | Upsert by Firebase UID, return user profile, 200 |
| GET /api/users/me | User profile, 404 before sync |
| PUT /api/users/me/preferences | Partial update of dark mode and positive scroll speed. 404 before sync |

User and version operations require a Firebase bearer ID token. Missing and invalid tokens return 401. Local development optionally uses the fixed dev-user UID. Errors use a detail property, with a list of field issues for 422 validation errors. Public routes accept anonymous requests. React handles favourites, playback history, capo shape offsets, chord editing UI, metronome, auto-scroll and both themes.
