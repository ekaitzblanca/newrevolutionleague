# NRL Admin

Local Angular workspace for managing members and teams. No deployment pipeline is configured.
Create and edit forms open in a modal dialog.

```powershell
cd frontend-admin
npm ci
npm start
```

Open [localhost:4201](http://localhost:4201). Angular calls the deployed HTTPS API on Render directly, using the URL in [environment.ts](./src/app/environments/environment.ts). No local backend or proxy is needed. **Writes change the deployed database.** Running the panel on loopback does not secure the API itself; the panel does not add authentication to the server.

The deployed backend must allow `http://localhost:4201` via CORS on `/Member` and `/Team`. If upgrading an already running panel, restart the dev server after removing the proxy configuration.

Run `npm run build` and `npm test -- --watch=false` to validate the workspace. The tests mock HTTP and do not change the deployed database.
