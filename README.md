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

GitHub Actions deploys the frontend to [GitHub Pages](https://ekaitzblanca.github.io/newrevolutionleague/) on pushes to `main`.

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

The seasons CRUD uses the existing `public.seasons` table and is available without authorization in all environments. `GET /Seasons` returns all seasons without pagination. `POST /Seasons` requires the integer `number` and returns the PostgreSQL-generated `id_season` UUID. `GET /Seasons/{id_season}` returns the season; `PUT /Seasons/{id_season}` returns its UUID and preserves `number` when omitted or `null`. `DELETE /Seasons/{id_season}` returns `true` on success. Requests with a valid UUID for a missing season return `404`.

The divisions CRUD uses the existing `public.divisions` table and is available without authorization in all environments. `GET /Divisions/{id_season}` lists only that season's divisions, without pagination. `POST /Divisions/{id_season}` takes the existing season UUID from the path and an integer `number` in the body, and returns the generated `id_division` UUID. `GET /Divisions/{id_season}/{id_division}` returns one division. Both GET responses include the related `season` object with its `id_season` and `number`; `id_season` is not repeated at the top level. `PUT /Divisions/{id_season}/{id_division}` updates only `number` when supplied and returns the UUID. `DELETE /Divisions/{id_season}/{id_division}` returns `true` on success. Requests for a division that does not belong to the specified season return `404`.
