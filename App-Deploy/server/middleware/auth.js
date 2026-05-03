import jwt from 'jsonwebtoken';

const jwtSecret = () => process.env.JWT_SECRET || 'fleettrack-dev-secret-change-me';

export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      companyId: user.company_id,
      role: user.role,
      name: user.name,
      email: user.email
    },
    jwtSecret(),
    { expiresIn: '12h' }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Token ausente.' });
  }

  try {
    req.user = jwt.verify(token, jwtSecret());
    return next();
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado.' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Acesso restrito ao administrador.' });
  }
  return next();
}

export function requireCompanyManager(req, res, next) {
  if (!['admin', 'manager'].includes(req.user?.role)) {
    return res.status(403).json({ message: 'Permissão insuficiente.' });
  }
  return next();
}
