import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import WebSocket, { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import companyRoutes from './routes/company.js';
import fleetRoutes, { persistPosition, scopedVehicles, statusFromPosition } from './routes/fleet.js';
import { buildSocketUrl, getPositions, traccarAuthHeader } from './services/traccar.js';

dotenv.config();

const jwtSecret = process.env.JWT_SECRET || 'fleettrack-dev-secret-change-me';
const app = express();
const server = http.createServer(app);
const clients = new Map();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/fleet', fleetRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'FleetTrack SaaS' });
});

function verifySocketClient(req) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const token = url.searchParams.get('token');
  if (!token) throw new Error('Token ausente');
  return jwt.verify(token, jwtSecret);
}

async function broadcastPositions(positions) {
  for (const position of positions) {
    persistPosition(position).catch(() => {});
  }

  for (const [client, user] of clients.entries()) {
    if (client.readyState !== WebSocket.OPEN) continue;
    const vehicles = await scopedVehicles(user);
    const allowedIds = new Set(vehicles.map((vehicle) => vehicle.traccar_device_id));
    const payload = positions
      .filter((position) => allowedIds.has(position.deviceId))
      .map((position) => ({
        deviceId: position.deviceId,
        position,
        status: statusFromPosition(position)
      }));
    client.send(JSON.stringify({ type: 'positions', payload }));
  }
}

const wss = new WebSocketServer({ server, path: '/api/socket' });

wss.on('connection', (client, req) => {
  try {
    const user = verifySocketClient(req);
    clients.set(client, user);
    client.send(JSON.stringify({ type: 'connected' }));
    client.on('close', () => clients.delete(client));
  } catch {
    client.close(1008, 'Não autorizado');
  }
});

function connectTraccarSocket() {
  const socket = new WebSocket(buildSocketUrl(), {
    headers: { Authorization: traccarAuthHeader() }
  });

  socket.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      const positions = Array.isArray(data.positions) ? data.positions : data.position ? [data.position] : [];
      if (positions.length) broadcastPositions(positions);
    } catch {
      // Traccar socket can send keep-alive frames that are not useful here.
    }
  });

  socket.on('close', () => {
    setTimeout(connectTraccarSocket, 5000);
  });

  socket.on('error', () => {
    socket.close();
  });
}

setInterval(async () => {
  if (!clients.size) return;
  try {
    await broadcastPositions(await getPositions());
  } catch {
    // Polling is a fallback; UI already shows Traccar offline through REST calls.
  }
}, 10000);

setTimeout(connectTraccarSocket, 1000);

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log(`FleetTrack API running on http://localhost:${port}`);
});
