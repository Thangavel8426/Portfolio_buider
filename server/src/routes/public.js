const express = require('express');
const { Portfolio } = require('../models/Portfolio');

const publicRouter = express.Router();

publicRouter.get('/:username', async (req, res, next) => {
  try {
    const username = String(req.params.username || '').trim().toLowerCase();
    if (!username) return res.status(404).json({ error: 'Not found' });

    const doc = await Portfolio.findOne({ username, isPublished: true }).lean();
    if (!doc?.published) return res.status(404).json({ error: 'Not found' });

    res.json({
      username,
      published: doc.published,
      publishedAt: doc.publishedAt,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = { publicRouter };

