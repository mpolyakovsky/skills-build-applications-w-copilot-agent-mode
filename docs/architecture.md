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

Record your plan here before editing code.

- Presentation tier decision: Use React routes and Bootstrap components for each capability. Fetch through the shared API client using relative `/api` paths, and display accessible loading, empty, success, and error states.
- Logic tier decision: Keep Express routes thin and put validation and business rules in explicit TypeScript services. Return deliberate 4xx responses for invalid requests and leave authentication for a later exercise.
- Data tier decision: Use Mongoose models for users, teams, activities, and workouts, with required fields, references, and appropriate value validation. Retain the shared MongoDB configuration and idempotent demo seed; preserve unrelated records and reconcile previous team membership.
- Activity tracking approach: Validate the activity type, positive minutes, and well-formed existing user and team IDs before saving. Calculate points from minutes, record the occurrence date, and return the stored fields when creating or listing activities.
- Team management approach: Validate the team name, mascot, and member IDs, default members to an empty array, and retain the submitted team details and members in create and list responses.
- Leaderboard approach: Sum activity points by team, sort totals highest first with a deterministic tie order, and return team names, totals, and 1-based ranks.
- Workout suggestions approach: Look up the user by email, consider their fitness goal and 10 most recent activities, and rank matching workout focuses first with an explanatory reason. Return a 4xx for an unknown user.

## Test plan

Run the relevant checks before and after each tier's changes; the starter contract tests are intentionally failing until the corresponding implementation is complete. Record actual outcomes when running them, distinguishing contract failures from setup failures such as missing dependencies or an unavailable MongoDB test binary.

- Data tier: `npm run test:data --prefix octofit-tracker/backend` checks model validation, references, and repeatable, non-destructive seeding. An assertion failure indicates the data contract is not yet met.
- API: `npm run test:api --prefix octofit-tracker/backend` checks activity and team creation, invalid input, leaderboard totals, and personalized suggestions. An assertion failure identifies behavior or response shapes that do not meet the API contract.
- Frontend: `npm test --prefix octofit-tracker/frontend` checks API-backed views and accessible loading, empty, and error states. An assertion failure indicates a missing view, request, or state.
- Backend build: `npm run build --prefix octofit-tracker/backend` checks TypeScript compilation; failures identify backend type or configuration errors.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` checks TypeScript compilation and the Vite production build; failures identify frontend type, configuration, or bundling errors.
