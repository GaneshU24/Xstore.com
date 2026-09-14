const jwt = require('jsonwebtoken');

function extractTokenFromHeader(req) {
  const header = req.headers?.authorization;
  if (!header || typeof header !== 'string') return null;
  const parts = header.split(' ');
  if (parts.length !== 2) return null;
  const [scheme, token] = parts;
  if (scheme !== 'Bearer') return null;
  return token;
}

function protect(req, res, next) {
  try {
    const token = extractTokenFromHeader(req);
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: missing token' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ message: 'JWT_SECRET is not configured' });
    }

    const decoded = jwt.verify(token, secret);

    // Expected shape from signToken: { userId, role, name, email, iat, exp }
    req.user = decoded;
    return next();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[authMiddleware.protect]', err?.message || err);
    return res.status(401).json({ message: 'Unauthorized: invalid or expired token' });
  }
}

function authorize(...permittedRoles) {
  const roles = permittedRoles.flat();

  return (req, res, next) => {
    const userRole = req.user?.role;

    if (!userRole) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!roles.includes(userRole)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }

    return next();
  };
}

module.exports = {
  protect,
  authorize,
};

