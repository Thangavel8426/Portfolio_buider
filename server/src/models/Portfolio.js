const mongoose = require('mongoose');

const PortfolioSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true, index: true, ref: 'User' },
    username: { type: String, required: true, index: true },
    draft: { type: mongoose.Schema.Types.Mixed, required: true },
    published: { type: mongoose.Schema.Types.Mixed, default: null },
    isPublished: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

PortfolioSchema.index({ username: 1, isPublished: 1 });

module.exports = {
  Portfolio: mongoose.model('Portfolio', PortfolioSchema),
};

