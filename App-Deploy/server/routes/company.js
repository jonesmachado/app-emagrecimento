import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { requireAuth, requireCompanyManager } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

function scopedCompanyId(req) {
  return req.user.role === 'admin' ? req.query.companyId || req.body.companyId : req.user.companyId;
}

router.get('/users', async (req, res) => {
  const companyId = scopedCompanyId(req);
  if (!companyId) return res.status(400).json({ message: 'Empresa obrigatória.' });

  const { rows } = await query(
    `SELECT id, name, email, role, active, created_at
     FROM users WHERE company_id = $1 ORDER BY name`,
    [companyId]
  );
  res.json(rows);
});

router.post('/users', requireCompanyManager, async (req, res) => {
  const companyId = scopedCompanyId(req);
  const { name, email, password, role = 'operator' } = req.body;
  if (!companyId) return res.status(400).json({ message: 'Empresa obrigatória.' });
  if (role === 'admin') return res.status(403).json({ message: 'Admin SaaS só pode ser criado no painel admin.' });

  const { rows } = await query(
    `INSERT INTO users (company_id, name, email, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, role, active`,
    [companyId, name, email, await bcrypt.hash(password, 12), role]
  );
  res.status(201).json(rows[0]);
});

export default router;
