const jwt = require('jsonwebtoken');
const SECRET_KEY = 'campus_claimguard_secret_key';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication token required.' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ error: 'FORBIDDEN', message: 'Invalid or expired token.' });
    req.user = user;
    next();
  });
};

const requireRole = (role) => {
  return (req, res, next) => {
    if (req.user && req.user.role === role) {
      next();
    } else {
      res.status(403).json({ error: 'ACCESS_DENIED', message: 'Insufficient role permissions.' });
    }
  };
};

module.exports = { authenticateToken, requireRole, SECRET_KEY };