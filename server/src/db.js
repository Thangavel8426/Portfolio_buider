const mongoose = require('mongoose');

async function connectDb(uri) {
  if (!uri) {
    const err = new Error('Missing MONGODB_URI');
    err.status = 500;
    throw err;
  }
  const isAtlas = String(uri).startsWith('mongodb+srv://');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  // eslint-disable-next-line no-console
  console.log(`[db] connected (${isAtlas ? 'atlas' : 'local'})`);
}

module.exports = { connectDb };

