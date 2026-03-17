const jwt = require('jsonwebtoken');

function requireJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error('Missing JWT_SECRET');
    err.status = 500;
    throw err;
  }
  return secret;
}

function signUserToken(user) {
  const secret = requireJwtSecret();
  return jwt.sign({ sub: String(user._id), username: user.username }, secret, { expiresIn: '7d' });
}

function verifyToken(token) {
  const secret = requireJwtSecret();
  return jwt.verify(token, secret);
}

module.exports = { signUserToken, verifyToken };

