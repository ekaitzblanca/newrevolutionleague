# New Revolution League

Website for a Spanish Rocket League competition. The repository currently contains the Angular frontend and development guidelines for a future ASP.NET Core API.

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

The API project has not been created yet. The [backend section of AGENTS.md](./AGENTS.md#backend) documents the planned structure and conventions for `backend/`. The frontend runs independently and GitHub Pages hosts only the frontend.
