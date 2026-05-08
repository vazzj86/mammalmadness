import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

app.use(express.json());
app.use(express.static('public'));

// In-memory demo data (replace with DB for production)
const state = {
  season: 'MMM 2026',
  teams: [
    { id: 'm1', name: 'Arctic Fox', seed: 1 },
    { id: 'm2', name: 'Wolverine', seed: 8 },
    { id: 'm3', name: 'Orca', seed: 4 },
    { id: 'm4', name: 'Sea Otter', seed: 5 },
    { id: 'm5', name: 'Jaguar', seed: 2 },
    { id: 'm6', name: 'Sloth', seed: 7 },
    { id: 'm7', name: 'Elephant Seal', seed: 3 },
    { id: 'm8', name: 'Snow Leopard', seed: 6 }
  ],
  matchups: [
    { id: 'q1', round: 1, slot: 1, a: 'm1', b: 'm2', winner: null },
    { id: 'q2', round: 1, slot: 2, a: 'm3', b: 'm4', winner: null },
    { id: 'q3', round: 1, slot: 3, a: 'm5', b: 'm6', winner: null },
    { id: 'q4', round: 1, slot: 4, a: 'm7', b: 'm8', winner: null },
    { id: 's1', round: 2, slot: 1, a: null, b: null, winner: null },
    { id: 's2', round: 2, slot: 2, a: null, b: null, winner: null },
    { id: 'f1', round: 3, slot: 1, a: null, b: null, winner: null }
  ]
};

const tById = () => Object.fromEntries(state.teams.map(t => [t.id, t]));
const findMatch = id => state.matchups.find(m => m.id === id);

function advanceBracket() {
  const q1 = findMatch('q1'); const q2 = findMatch('q2');
  const q3 = findMatch('q3'); const q4 = findMatch('q4');
  const s1 = findMatch('s1'); const s2 = findMatch('s2');
  const f1 = findMatch('f1');

  s1.a = q1.winner; s1.b = q2.winner;
  s2.a = q3.winner; s2.b = q4.winner;

  if (s1.winner && (s1.winner !== s1.a && s1.winner !== s1.b)) s1.winner = null;
  if (s2.winner && (s2.winner !== s2.a && s2.winner !== s2.b)) s2.winner = null;

  f1.a = s1.winner;
  f1.b = s2.winner;

  if (f1.winner && (f1.winner !== f1.a && f1.winner !== f1.b)) f1.winner = null;
}

app.get('/api/state', (_req, res) => {
  res.json(state);
});

app.post('/api/admin/match/:id/winner', (req, res) => {
  const { id } = req.params;
  const { winnerId } = req.body;

  const match = findMatch(id);
  if (!match) return res.status(404).json({ error: 'Match not found' });

  if (winnerId !== null && winnerId !== match.a && winnerId !== match.b) {
    return res.status(400).json({ error: 'Winner must be a participant in the match' });
  }

  match.winner = winnerId;
  advanceBracket();
  io.emit('state:update', state);

  res.json({ ok: true, state });
});

io.on('connection', socket => {
  socket.emit('state:update', state);
});

const port = process.env.PORT || 3000;
httpServer.listen(port, () => {
  console.log(`MMM bracket app running on http://localhost:${port}`);
});
