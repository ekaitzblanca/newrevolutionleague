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

The Teams, Schedule, and Standings sections resolve the route numbers using `/Season`. Teams uses `/DivisionTeam/{id_division}`, Schedule uses `/Schedule/{id_division}`, and Standings uses `/Standing/{id_season}/{id_division}`. Statistics is not connected to data yet.

## Backend

The [ASP.NET Core project](./backend/NewRevolutionLeague.csproj) targets .NET 10. Set the PostgreSQL connection string via the `ConnectionStrings__NewRevolutionLeagueDB` environment variable, which maps to `ConnectionStrings:NewRevolutionLeagueDB`. Do not commit credentials to `appsettings.json`. Run the following from the repository root:

```powershell
dotnet run --project .\backend\NewRevolutionLeague.csproj --launch-profile http
```

[Swagger UI](http://localhost:5199/swagger) and its [OpenAPI document](http://localhost:5199/swagger/v1/swagger.json) are enabled in all environments, including production. See the [backend section of AGENTS.md](./AGENTS.md#backend) for development conventions. The frontend runs independently and GitHub Pages hosts only the frontend.

The backend references Newtonsoft.Json for MVC, Mapster, and EF Core with the Npgsql provider. The MVC serializer has not been changed. The application does not create or migrate the database schema.

The members CRUD uses the existing `public.members` table and is available without authorization in all environments. It supports `GET` and `POST` on `/Member` and `GET`, `PUT`, and `DELETE` on `/Member/{id_member}`. `GET /Member` returns all members ordered by `id_member`, without pagination. Use Swagger UI with a development database when trying write requests.

Member objects use the database column names: `id_member`, `nickname`, `discord`, `platform`, and `platform_id`. PostgreSQL generates `id_member` as a UUID. `POST` and `PUT` return the UUID as a JSON string; `DELETE` returns `true` if a member was deleted or `false` if none matched. `GET` by ID and `PUT` return `404` when the member does not exist.

`GET /Team` lists all teams, and `GET /Team/{id_team}` returns one team. `POST /Team` requires nonblank `name` and `tag` and accepts an optional `logo`. `PUT /Team/{id_team}` preserves omitted or `null` fields. Both writes return the team UUID. `DELETE /Team/{id_team}` returns `true` on success. Requests for a missing team return `404`.

`GET /Season` returns all seasons in ascending order by `number`, without pagination. Each season includes a `divisions` array sorted by `number` in ascending order, with each division's `id_division` and `number`.

`GET /Season/{id_season}` returns one season. `POST /Season` requests can specify an integer `number`; `PUT /Season/{id_season}` preserves it when omitted or `null`. Both writes return the season UUID. `DELETE /Season/{id_season}` returns `true` on success. PostgreSQL cascades the deletion to the season's divisions.

`GET /AdminDivision/{id_season}` lists all divisions matching the season ID, without pagination or guaranteed order. It returns `[]` when there are no matches. `GET /AdminDivision/{id_season}/{id_division}` returns a single division. `POST` on the collection accepts an integer `number`; `PUT` on a division preserves `number` when omitted or `null`. Both writes return the division UUID. `DELETE` returns `true` on success and uses the existing PostgreSQL foreign keys for dependent data. Accessing a division outside the specified season returns `404`. These write endpoints are unauthenticated in all environments.

`GET /DivisionTeam/{id_division}` returns an array. Each entry includes its `team`, `manager`, optional `coach`, and `division_team_roster` with the `member` for each active roster entry. An existing division without teams returns `[]`; an unknown division returns `404`.

`GET /DivisionTeam/{id_division}/{id_team}` returns one assignment in that same format. `POST /DivisionTeam/{id_division}/{id_team}` assigns an existing team using both IDs from the route. The request body contains `manager` (a member UUID) and an optional `coach` (a member UUID). `PUT` on the same route updates the manager and coach without changing the assignment's key. Omitted or `null` fields keep their current values. `DELETE` on the individual route removes the assignment, not the team itself. All three writes return `true` on success. PostgreSQL handles dependent records according to the existing foreign keys. Missing assignments return `404`; invalid references return `400`. Duplicate assignments or deletions blocked by dependent records return `409`.

`GET /AdminDivisionTeamRoster/{id_division}/{id_team}` lists the active roster, and `GET` with `/{id_member}` returns one entry. `POST`, `PUT`, and `DELETE` use the same individual route and return `true` on success. `POST` accepts `is_captain` and `is_substitute` (both default to `false`); `PUT` preserves omitted or `null` values. A missing roster entry returns `404` on detail, update, or deletion. `DELETE` removes only the roster entry, so the same member can be added again later. Public roster reads still use `DivisionTeam`.

`GET /Schedule/{id_division}` returns the division's calendar as a list of matchdays ordered by number. Each matchday includes `start_date` and `finish_date` as `YYYY-MM-DD` dates, with matches ordered by scheduled date and then ID. An existing division with no matchdays returns `[]`; an unknown division returns `404`. For `PLAYED` matches, `home_game_wins` and `away_game_wins` count the games won by each side after summing its players' goals per game. Both fields are `null` when there is no complete result or the match is not `PLAYED`. The calendar shows the teams and status for pending and scheduled matches, the score when available for played matches, and the recorded winner for forfeits. `forfeit_winner` is `HOME`, `AWAY`, or `null` when no valid winner is available.

The calendar displays the selected matchday's start and finish dates next to the navigation arrows.

The admin panel uses `/AdminMember`, `/AdminTeam`, `/AdminSeason`, `/AdminDivision`, `/AdminDivisionTeam`, `/AdminDivisionTeamRoster`, `/AdminMatchday`, `/AdminMatch`, and `/AdminMatchGame`. In the matchday list, **Ver partidos** opens the match CRUD with team options from the division. In the match list, **Ver juegos** opens the game CRUD for that match. The matchday CRUD lives in [Features/Admin/Matchdays](./backend/Features/Admin/Matchdays) and is exposed by [AdminMatchdayController](./backend/Controllers/Admin/AdminMatchdayController.cs).

`GET /AdminMatchday/{id_division}` lists a division's matchdays ordered by `number` and then `id_matchday` and returns `[]` if there are none. `GET /AdminMatchday/{id_division}/{id_matchday}` returns one matchday without its matches; `/Schedule` remains the endpoint for the full calendar. `POST` on the collection accepts `number`, `start_date`, and `finish_date` (`YYYY-MM-DD`). `PUT` on the individual route preserves omitted or `null` fields. Both writes return the matchday UUID. The admin form checks that the finish date does not precede the start date. `DELETE` returns `true` on success; PostgreSQL cascades the deletion to matches, games, and player results. Individual operations return `404` if the matchday is not in the specified division.

`GET /AdminMatch/{id_matchday}` lists matches ordered by `scheduled_at` and then `id_match`; append `/{id_match}` for detail, update, or deletion. Both reads return `team_home` and `team_away` as team objects. `POST` on the collection requires `id_team_home`, `id_team_away`, and `status` (`PENDING`, `SCHEDULED`, `PLAYED`, or `FORFEIT`). `scheduled_at` is an optional `YYYY-MM-DD` date, and `forfeit_winner` accepts `HOME`, `AWAY`, or `null`. `PUT` preserves omitted or null values, except that setting a status other than `FORFEIT` clears the stored forfeit winner if no new winner is supplied. `POST` and `PUT` return the match UUID; `DELETE` returns `true` and leaves dependent deletions to the database. This API manages match records, not games or scores.

`GET /AdminMatchGame/{id_match}` lists a match's games ordered by `game_number` and then `id_match_game`. Append `/{id_match_game}` for detail, update, or deletion. `POST` on the collection requires `game_number`, the only editable field. `PUT` preserves it when omitted or `null`. `POST` and `PUT` return the game UUID. `DELETE` returns `true` and leaves dependent deletions to the database. Individual operations return `404` if the game is not in the specified match. Player results are not part of this CRUD.

`GET /AdminGamePlayer/{id_match_game}` lists a game's player results. Append `/{id_member}` for detail, creation, update, or deletion. Reads include the nested `member`, `side`, and player stats. `POST` requires `side` (`HOME` or `AWAY`) and accepts optional `score`, `goals`, `assists`, `saves`, `shots`, and `demolitions`. `PUT` preserves omitted or `null` fields. Writes return `true`; deleting a result does not delete the member or the game. Detail, update, and deletion return `404` when the player result is not in the specified game. In the admin game list, **Ver jugadores** opens this CRUD and lets the operator select an existing member.

`GET /Standing/{id_season}/{id_division}` returns the division's registered teams with their position, series won and lost, games won and lost, and game difference. Teams are ranked by series won and then game difference, both descending. Teams tied on both share a position and are displayed by team ID. A played series counts when its recorded player goals determine every game's winner and the series winner. A `HOME` or `AWAY` forfeit counts towards series wins and losses only, without assigning a game score. Results that cannot be determined are logged and not counted. The endpoint returns `[]` for an existing division with no teams and `404` for a division outside the specified season.

The calendar, division teams, and standings routes have dedicated controller prefixes. Statistics has no public endpoint yet.

### Deploying the backend to Render

The backend Docker image is defined in [`backend/Dockerfile`](./backend/Dockerfile). Create a Render Web Service using the repository's `main` branch and configure:

- Runtime: Docker
- Root Directory: `backend`
- Dockerfile Path: `Dockerfile`
- Docker Build Context Directory: `.`
- Port: `10000`
- Auto-Deploy: disabled; GitHub Actions triggers deployments after a successful build

Set `ConnectionStrings__NewRevolutionLeagueDB` as a secret environment variable on the Render service. In GitHub, add the Render deploy hook URL as the repository Actions secret `RENDER_DEPLOY_HOOK_URL`. Never commit either value. The backend workflow builds the .NET project and Docker image on pull requests and pushes to `main`; after a successful push build, it triggers Render to deploy that exact commit. No backend test project exists yet, so the workflow currently validates by building.

Members, Teams, Seasons, Divisions, DivisionTeam assignments, roster entries, matchdays, matches, match games, and game player results have write endpoints. They do not require authentication, so deploying this API publicly exposes them to anyone who can reach it. Add authorization before using them with production data. The API allows GET requests from the GitHub Pages origin and `http://localhost:4200` for frontend development. The local admin panel at `http://localhost:4201` has a separate CORS policy for GET, POST, PUT, and DELETE across the API.
