import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/companies', async (_req, res) => {
  const { rows } = await query(
    `SELECT c.*,
      COUNT(DISTINCT v.id)::int AS vehicles,
      COUNT(DISTINCT u.id)::int AS users
     FROM companies c
     LEFT JOIN vehicles v ON v.company_id = c.id
     LEFT JOIN users u ON u.company_id = c.id
     GROUP BY c.id
     ORDER BY c.created_at DESC`
  );
  res.json(rows);
});

router.post('/companies', async (req, res) => {
  const { name, document } = req.body;
  const { rows } = await query(
    'INSERT INTO companies (name, document) VALUES ($1, $2) RETURNING *',
    [name, document || null]
  );
  res.status(201).json(rows[0]);
});

router.put('/companies/:id', async (req, res) => {
  const { name, document, active } = req.body;
  const { rows } = await query(
    `UPDATE companies SET name = $1, document = $2, active = $3
     WHERE id = $4 RETURNING *`,
    [name, document || null, active, req.params.id]
  );
  res.json(rows[0]);
});

router.get('/users', async (_req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.role, u.active, u.company_id, c.name AS company_name
     FROM users u LEFT JOIN companies c ON c.id = u.company_id
     ORDER BY u.created_at DESC`
  );
  res.json(rows);
});

router.post('/users', async (req, res) => {
  const { name, email, password, role, companyId } = req.body;
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await query(
    `INSERT INTO users (company_id, name, email, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, company_id, name, email, role, active`,
    [companyId || null, name, email, hash, role]
  );
  res.status(201).json(rows[0]);
});

router.post('/vehicles', async (req, res) => {
  const { companyId, traccarDeviceId, name, plate, model } = req.body;
  const { rows } = await query(
    `INSERT INTO vehicles (company_id, traccar_device_id, name, plate, model)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [companyId, traccarDeviceId, name, plate || null, model || null]
  );
  res.status(201).json(rows[0]);
});

export default router;
