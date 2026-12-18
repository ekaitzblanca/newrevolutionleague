# New Revolution League

Website for a Spanish Rocket League competition. The repository contains an Angular frontend and an ASP.NET Core backend.

## Frontend

The Angular application lives in `frontend/`. The deployment workflow uses Node.js 24.

```powershell
cd frontend
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). From `frontend/`, run `npm run build` to compile the app and `npm test -- --watch=false` to run the tests once.

The registration page keeps its form button disabled until `formUrl` in [RegistrationsPageComponent](./frontend/src/app/pages/registrations/registrations-page.component.ts) is set to the public Google Forms link.
The header and registration help section share the official email, Discord invite, and X profile from [league-contact.ts](./frontend/src/app/league-contact.ts).
The About menu links to the About page and the separate [Donations page](http://localhost:4200/donations), which displays the QR code in [qrcode.webp](./frontend/public/images/qrcode.webp).

The navigation loads seasons and divisions from the API. Local development uses `http://localhost:5199`, so start the backend as well. Production builds use `https://newrevolutionleague.onrender.com`.

GitHub Actions deploys the frontend to [GitHub Pages](https://ekaitzblanca.github.io/newrevolutionleague/) on pushes to `main`.
Division links use `/{seasonNumber}/{divisionNumber}` relative to the site base path, for example `/newrevolutionleague/2/1`. The Pages deployment copies the Angular entry point to `404.html` so the router can handle direct visits and reloads; GitHub Pages still serves that fallback with HTTP 404.

The Teams section resolves the route numbers using `/Seasons` and loads each division's teams, staff, and rosters from `/Divisions/{id_season}/{id_division}`. Standings, Statistics, and Schedule are not connected to data yet.

## Backend

The [ASP.NET Core project](./backend/NewRevolutionLeague.csproj) targets .NET 10. Set the PostgreSQL connection string via the `ConnectionStrings__NewRevolutionLeagueDB` environment variable, which maps to `ConnectionStrings:NewRevolutionLeagueDB`. Do not commit credentials to `appsettings.json`. Run the following from the repository root:

```powershell
dotnet run --project .\backend\NewRevolutionLeague.csproj --launch-profile http
```

[Swagger UI](http://localhost:5199/swagger) and its [OpenAPI document](http://localhost:5199/swagger/v1/swagger.json) are enabled in all environments, including production. See the [backend section of AGENTS.md](./AGENTS.md#backend) for development conventions. The frontend runs independently and GitHub Pages hosts only the frontend.

The backend references Newtonsoft.Json for MVC, Mapster, and EF Core with the Npgsql provider. The MVC serializer has not been changed. The application does not create or migrate the database schema.

The members CRUD uses the existing `public.members` table and is available without authorization in all environments. It supports `GET` and `POST` on `/Members` and `GET`, `PUT`, and `DELETE` on `/Members/{id_member}`. `GET /Members` returns all members ordered by `id_member`, without pagination. Use Swagger UI with a development database when trying write requests.

Member objects use the database column names: `id_member`, `nickname`, `discord`, `platform`, and `platform_id`. PostgreSQL generates `id_member` as a UUID. `POST` and `PUT` return the UUID as a JSON string; `DELETE` returns `true` if a member was deleted or `false` if none matched. `GET` by ID and `PUT` return `404` when the member does not exist.

The teams CRUD uses the existing `public.teams` table and is available without authorization in all environments. `GET /Teams` returns all teams without pagination. `POST /Teams` requires `name` and `tag`, accepts an optional `logo`, and returns the PostgreSQL-generated `id_team` UUID. `GET /Teams/{id_team}` returns the team; `PUT /Teams/{id_team}` preserves omitted or `null` fields and returns the UUID. `DELETE /Teams/{id_team}` returns `true` on success. Requests with a valid UUID for a missing team return `404`.

The seasons CRUD uses the existing `public.seasons` table and is available without authorization in all environments. `GET /Seasons` returns all seasons in ascending order by `number`, without pagination, and `GET /Seasons/{id_season}` returns one season; both include a `divisions` array sorted by `number` in ascending order and containing each division's `id_division` and `number`. `POST /Seasons` requires the integer `number` and returns the PostgreSQL-generated `id_season` UUID. `PUT /Seasons/{id_season}` returns its UUID and preserves `number` when omitted or `null`. `DELETE /Seasons/{id_season}` returns `true` on success. Requests with a valid UUID for a missing season return `404`.

The divisions CRUD uses the existing `public.divisions` table and is available without authorization in all environments. `GET /Divisions/{id_season}` lists only that season's divisions, without pagination, and returns `id_division` and `number`. `POST /Divisions/{id_season}` takes the existing season UUID from the path and an integer `number` in the body, and returns the generated `id_division` UUID. `GET /Divisions/{id_season}/{id_division}` returns one division with its `season` and `division_teams`. Each division team includes its `team`, `manager`, optional `coach`, and `division_team_roster` with the `member` for each active entry (`left_on` is `null`). `PUT /Divisions/{id_season}/{id_division}` updates only `number` when supplied and returns the UUID. `DELETE /Divisions/{id_season}/{id_division}` returns `true` on success. Requests for a division that does not belong to the specified season return `404`.

`GET /Divisions/{id_season}/{id_division}/matchdays` returns the division's calendar as a list of matchdays ordered by number, with matches ordered by scheduled date and then ID. An existing division with no matchdays returns `[]`; a division outside the specified season returns `404`. The calendar shows dates (no kickoff time is stored), match statuses and recorded forfeit winners. Numeric scores are not calculated yet.

### Deploying the backend to Render

The backend Docker image is defined in [`backend/Dockerfile`](./backend/Dockerfile). Create a Render Web Service using the repository's `main` branch and configure:

- Runtime: Docker
- Root Directory: `backend`
- Dockerfile Path: `Dockerfile`
- Docker Build Context Directory: `.`
- Port: `10000`
- Auto-Deploy: disabled; GitHub Actions triggers deployments after a successful build

Set `ConnectionStrings__NewRevolutionLeagueDB` as a secret environment variable on the Render service. In GitHub, add the Render deploy hook URL as the repository Actions secret `RENDER_DEPLOY_HOOK_URL`. Never commit either value. The backend workflow builds the .NET project and Docker image on pull requests and pushes to `main`; after a successful push build, it triggers Render to deploy that exact commit. No backend test project exists yet, so the workflow currently validates by building.

The current CRUD endpoints do not require authentication and Swagger is enabled in all environments. Deploying this API publicly therefore exposes its write and delete operations to anyone who can reach it. Add authorization before using it with production data. The API allows GET requests from the GitHub Pages origin and `http://localhost:4200` for frontend development.
