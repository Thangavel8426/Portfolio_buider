const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { User } = require('../models/User');
const { signUserToken } = require('../lib/jwt');

const authRouter = express.Router();

function normalizeUsername(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_]/g, '');
}

const signupSchema = z.object({
  username: z.string().min(3).max(30).transform(normalizeUsername),
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
  password: z.string().min(8).max(72),
});

authRouter.post('/signup', async (req, res, next) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid signup data',
        details: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    const input = parsed.data;

    const existing = await User.findOne({
      $or: [{ username: input.username }, { email: input.email }],
    }).lean();
    if (existing) {
      const err = new Error('Username or email already exists');
      err.status = 409;
      throw err;
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await User.create({
      username: input.username,
      email: input.email,
      passwordHash,
    });

    const token = signUserToken(user);
    res.status(201).json({
      token,
      user: { id: String(user._id), username: user.username, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

const loginSchema = z.object({
  emailOrUsername: z.string().min(3).max(255),
  password: z.string().min(8).max(72),
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid login data',
        details: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    const input = parsed.data;
    const key = input.emailOrUsername.trim().toLowerCase();

    const user = await User.findOne({
      $or: [{ email: key }, { username: key }],
    });
    if (!user) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    const token = signUserToken(user);
    res.json({
      token,
      user: { id: String(user._id), username: user.username, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = { authRouter };

