# March Mammal Madness Live Bracket (MVP)

A simple real-time bracket app prototype for classroom use.

## Features

- Shared live bracket view for participants.
- Admin page where a teacher sets winners.
- Real-time updates to all connected clients via WebSockets.
- Automatic advancement from quarterfinals -> semifinals -> final.

## Run

```bash
npm install
npm start
```

Open:

- Participant view: `http://localhost:3000/`
- Admin view: `http://localhost:3000/admin.html`

## Notes for production

This MVP stores data in memory and resets on restart. For yearly use, replace state with a database-backed model (e.g., Postgres/Supabase) and add authentication/roles.
