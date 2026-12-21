# NRL Admin

Local Angular workspace for managing members, teams, seasons, and each season's divisions. No deployment pipeline is configured.
Create and edit forms open in a modal dialog.
Select a row to enable the table-level edit and delete buttons.
Use the filters under each data column heading to narrow the current list. Filters can be combined.
Click a data column heading to sort the filtered rows. Click it again to reverse the order.

```powershell
cd frontend-admin
npm ci
npm start
```

Open [localhost:4201](http://localhost:4201). Angular calls the deployed HTTPS API on Render directly, using the URL in [environment.ts](./src/app/environments/environment.ts). No local backend or proxy is needed. **Writes change the deployed database.** Running the panel on loopback does not secure the API itself; the panel does not add authentication to the server.

The deployed backend allows `http://localhost:4201` via CORS across the API for GET, POST, PUT, and DELETE. In **Temporadas**, open **Ver divisiones** and then **Ver equipos** to manage a division's team assignments. Select an existing team, a manager, and optionally a coach. Editing can change the manager and coach, but the API does not support clearing a coach already assigned. Removing an assignment does not delete the team from the team catalog.

Run `npm run build` and `npm test -- --watch=false` to validate the workspace. The tests mock HTTP and do not change the deployed database.

The panel uses the `AdminMember`, `AdminTeam`, `AdminSeason`, `AdminDivision`, `AdminDivisionTeam`, `AdminDivisionTeamRoster`, and `AdminMatchday` endpoints. Deploy a backend with these routes before using this version of the panel.

From a division's team list, open **Ver plantilla** to add or remove current members and set their captain or substitute roles. Removing a roster entry does not delete the member or match results.

From a season's division list, open **Ver jornadas** to create or edit matchday numbers and dates. Deleting a matchday also deletes its matches and results.
