import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const baseURL = process.env.TRACCAR_URL || 'http://localhost:8082';

const traccar = axios.create({
  baseURL,
  timeout: 10000,
  auth: {
    username: process.env.TRACCAR_USER || '',
    password: process.env.TRACCAR_PASSWORD || ''
  }
});

export async function getDevices() {
  const { data } = await traccar.get('/api/devices');
  return data;
}

export async function getPositions() {
  const { data } = await traccar.get('/api/positions');
  return data;
}

export async function sendCommand(deviceId, type) {
  const { data } = await traccar.post('/api/commands/send', { deviceId, type });
  return data;
}

export function buildSocketUrl() {
  const url = new URL(baseURL);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.pathname = '/api/socket';
  url.search = '';
  return url.toString();
}

export function traccarAuthHeader() {
  const user = process.env.TRACCAR_USER || '';
  const password = process.env.TRACCAR_PASSWORD || '';
  return `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`;
}
