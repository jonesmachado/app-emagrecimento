import express from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { getDevices, getPositions, sendCommand } from '../services/traccar.js';

const router = express.Router();
router.use(requireAuth);

function statusFromPosition(position) {
  const ignition = Boolean(position?.attributes?.ignition);
  const speed = Number(position?.speed || 0);
  if (!ignition) return 'off';
  if (speed < 2) return 'idle';
  return 'on';
}

function canAccessVehicle(user, vehicle) {
  return user.role === 'admin' || Number(vehicle.company_id) === Number(user.companyId);
}

async function scopedVehicles(user) {
  const params = [];
  let where = 'WHERE v.active = TRUE';
  if (user.role !== 'admin') {
    params.push(user.companyId);
    where += ` AND v.company_id = $${params.length}`;
  }

  const { rows } = await query(
    `SELECT v.*, c.name AS company_name
     FROM vehicles v
     JOIN companies c ON c.id = v.company_id
     ${where}
     ORDER BY v.name`,
    params
  );
  return rows;
}

router.get('/vehicles', async (req, res) => {
  const vehicles = await scopedVehicles(req.user);
  let devices = [];
  let positions = [];
  let traccarOnline = true;

  try {
    [devices, positions] = await Promise.all([getDevices(), getPositions()]);
  } catch (error) {
    traccarOnline = false;
  }

  const byDevice = new Map(devices.map((device) => [device.id, device]));
  const byPosition = new Map(positions.map((position) => [position.deviceId, position]));

  res.json({
    traccarOnline,
    vehicles: vehicles.map((vehicle) => {
      const device = byDevice.get(vehicle.traccar_device_id);
      const position = byPosition.get(vehicle.traccar_device_id);
      return {
        id: vehicle.id,
        companyId: vehicle.company_id,
        companyName: vehicle.company_name,
        traccarDeviceId: vehicle.traccar_device_id,
        name: vehicle.name,
        plate: vehicle.plate,
        model: vehicle.model,
        status: statusFromPosition(position),
        lastUpdate: position?.fixTime || device?.lastUpdate,
        position
      };
    })
  });
});

router.get('/history/:vehicleId', async (req, res) => {
  const { rows: vehicleRows } = await query('SELECT * FROM vehicles WHERE id = $1', [req.params.vehicleId]);
  const vehicle = vehicleRows[0];
  if (!vehicle || !canAccessVehicle(req.user, vehicle)) {
    return res.status(404).json({ message: 'Veículo não encontrado.' });
  }

  const from = req.query.from ? new Date(req.query.from) : new Date(Date.now() - 24 * 60 * 60 * 1000);
  const to = req.query.to ? new Date(req.query.to) : new Date();

  const { rows } = await query(
    `SELECT latitude, longitude, speed, ignition, recorded_at
     FROM route_history
     WHERE vehicle_id = $1 AND recorded_at BETWEEN $2 AND $3
     ORDER BY recorded_at ASC`,
    [vehicle.id, from, to]
  );

  res.json(rows);
});

router.post('/commands/send', async (req, res) => {
  const { deviceId, type } = req.body;
  if (!['engineStop', 'engineResume'].includes(type)) {
    return res.status(400).json({ message: 'Tipo de comando inválido.' });
  }

  const { rows } = await query('SELECT * FROM vehicles WHERE traccar_device_id = $1', [deviceId]);
  const vehicle = rows[0];
  if (!vehicle || !canAccessVehicle(req.user, vehicle)) {
    return res.status(404).json({ message: 'Veículo não encontrado.' });
  }

  try {
    const result = await sendCommand(Number(deviceId), type);
    res.json({ ok: true, result });
  } catch (error) {
    res.status(502).json({
      message: 'Falha ao enviar comando para o Traccar.',
      detail: error.response?.data || error.message
    });
  }
});

export async function persistPosition(position) {
  if (!position?.deviceId || !position.latitude || !position.longitude) return;
  const { rows } = await query('SELECT id FROM vehicles WHERE traccar_device_id = $1', [position.deviceId]);
  const vehicle = rows[0];
  if (!vehicle) return;

  await query(
    `INSERT INTO route_history (vehicle_id, traccar_device_id, latitude, longitude, speed, ignition, recorded_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      vehicle.id,
      position.deviceId,
      position.latitude,
      position.longitude,
      position.speed || 0,
      Boolean(position.attributes?.ignition),
      position.fixTime || position.deviceTime || new Date()
    ]
  );
}

export { scopedVehicles, statusFromPosition };
export default router;
