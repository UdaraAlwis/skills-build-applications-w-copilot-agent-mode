# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Build React pages around a shared API client. Keep fetching and loading/error/empty presentation state in the presentation tier, and keep domain rules on the server.
- Logic tier decision: Implement focused Express routes and service helpers under `octofit-tracker/backend/src`. Validate request IDs and fields before querying Mongoose, and return deliberate 4xx responses for bad input.
- Data tier decision: Define Mongoose validation and relationships in `octofit-tracker/backend/src/models`, then use `src/scripts/seed.ts` to provide repeatable school fitness data.
- Activity tracking approach: Validate existing user/team ObjectIds, create activities with computed points and `occurredAt`, and expose list/create routes that return the stored contract shape.
- Team management approach: Require a name and mascot, validate members as existing user references, and expose team creation/listing with names, mascots, and member data.
- Leaderboard approach: Aggregate activity points by team, sort highest first, and attach a 1-based rank to each leaderboard entry.
- Workout suggestions approach: Find the seeded user by email, derive the first suggestion from the user's goal or recent activity type, and include a matching reason; return a 404 for unknown emails.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Red baseline: 4 of 5 tests fail because User, Team, Activity, and Workout fields lack their required Mongoose validation.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Red baseline: 4 of 4 tests fail. Invalid activity/team input needs deliberate 400 responses, leaderboard aggregation is unimplemented, and workout suggestions do not match user activity patterns.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Red baseline: 15 of 15 tests fail because the presentation contract for loading, success, empty, and accessible API-error states is not implemented.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Reserved for implementation verification after the API and data tiers are complete.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Reserved for implementation verification after the presentation tier is complete.
