const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { authRouter } = require('./routes/auth');
const { portfolioRouter } = require('./routes/portfolio');
const { publicRouter } = require('./routes/public');

function createApp() {
  require('dotenv').config();

  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));
  app.use(morgan('dev'));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRouter);
  app.use('/api/portfolio', portfolioRouter);
  app.use('/api/public', publicRouter);

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = Number(err?.status || 500);
    const message = err?.message || 'Server error';
    res.status(status).json({ error: message });
  });

  return app;
}

module.exports = { createApp };

