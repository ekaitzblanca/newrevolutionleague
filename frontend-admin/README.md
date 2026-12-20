# NRL Admin

Local Angular workspace for managing members and teams. No deployment pipeline is configured.

```powershell
cd frontend-admin
npm ci
npm start
```

Open [localhost:4201](http://localhost:4201). The Angular development proxy sends requests to the deployed HTTPS API on Render; no local backend is needed. **Writes change the deployed database.** Running the panel on loopback does not secure the API itself; the panel does not add authentication to the server.

The [proxy](./proxy.conf.json) uses the deployed `/Member` and `/Team` routes. Both sections require the backend version that exposes those routes. If upgrading an already running panel, restart the dev server to load the proxy configuration. Do not expose the development proxy publicly.

Run `npm run build` and `npm test -- --watch=false` to validate the workspace. The tests mock HTTP and do not change the deployed database.
