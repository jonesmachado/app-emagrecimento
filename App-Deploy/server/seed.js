import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { pool, query } from './db.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.join(__dirname, '..', 'database', 'seed.sql');

try {
  const seedSql = await fs.readFile(seedPath, 'utf8');
  await pool.query(seedSql);

  const email = process.env.SEED_ADMIN_EMAIL || 'admin@fleettrack.local';
  const password = process.env.SEED_ADMIN_PASSWORD || 'admin123';
  const hash = await bcrypt.hash(password, 12);

  await query(
    `INSERT INTO users (company_id, name, email, password_hash, role)
     VALUES (NULL, 'Administrador SaaS', $1, $2, 'admin')
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin', active = TRUE`,
    [email, hash]
  );

  await query(
    `INSERT INTO users (company_id, name, email, password_hash, role)
     VALUES (1, 'Gestor Demonstração', 'gestor@fleettrack.local', $1, 'manager')
     ON CONFLICT (email) DO NOTHING`,
    [await bcrypt.hash('gestor123', 12)]
  );

  console.log(`Seed complete. Admin: ${email} / ${password}`);
  console.log('Demo manager: gestor@fleettrack.local / gestor123');
} catch (error) {
  console.error('Seed failed:', error.message || error.code || error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
