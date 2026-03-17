const express = require('express');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const { Portfolio } = require('../models/Portfolio');

const portfolioRouter = express.Router();

portfolioRouter.use(requireAuth);

portfolioRouter.get('/me', async (req, res, next) => {
  try {
    const doc = await Portfolio.findOne({ userId: req.auth.userId }).lean();
    res.json({
      username: req.auth.username,
      draft: doc?.draft || null,
      published: doc?.published || null,
      isPublished: Boolean(doc?.isPublished),
      publishedAt: doc?.publishedAt || null,
    });
  } catch (err) {
    next(err);
  }
});

const saveSchema = z.object({
  draft: z.unknown(),
});

portfolioRouter.put('/me', async (req, res, next) => {
  try {
    const input = saveSchema.parse(req.body);
    const doc = await Portfolio.findOneAndUpdate(
      { userId: req.auth.userId },
      {
        $set: {
          userId: req.auth.userId,
          username: req.auth.username,
          draft: input.draft,
        },
      },
      { upsert: true, new: true }
    ).lean();
    res.json({
      username: doc.username,
      draft: doc.draft,
      isPublished: Boolean(doc.isPublished),
      publishedAt: doc.publishedAt || null,
    });
  } catch (err) {
    if (err?.name === 'ZodError') {
      err.status = 400;
      err.message = 'Invalid portfolio data';
    }
    next(err);
  }
});

portfolioRouter.post('/publish', async (req, res, next) => {
  try {
    const doc = await Portfolio.findOne({ userId: req.auth.userId });
    if (!doc || !doc.draft) {
      const err = new Error('Nothing to publish');
      err.status = 400;
      throw err;
    }
    doc.username = req.auth.username;
    doc.published = doc.draft;
    doc.isPublished = true;
    doc.publishedAt = new Date();
    await doc.save();

    res.json({
      username: doc.username,
      isPublished: true,
      publishedAt: doc.publishedAt,
      publicPath: `/${doc.username}`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = { portfolioRouter };

