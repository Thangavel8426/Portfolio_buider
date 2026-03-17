const { verifyToken } = require('../lib/jwt');

function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const [kind, token] = header.split(' ');
  if (kind !== 'Bearer' || !token) {
    const err = new Error('Unauthorized');
    err.status = 401;
    return next(err);
  }
  try {
    const payload = verifyToken(token);
    req.auth = { userId: payload.sub, username: payload.username };
    return next();
  } catch {
    const err = new Error('Unauthorized');
    err.status = 401;
    return next(err);
  }
}

module.exports = { requireAuth };

