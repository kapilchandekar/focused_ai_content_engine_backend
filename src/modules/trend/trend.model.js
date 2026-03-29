const mongoose = require('mongoose');

const trendSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      required: true,
      enum: ['reddit', 'google_trends', 'twitter_trends', 'custom'],
    },
    summary: {
      type: String,
    },
    url: {
      type: String,
    },
    category: {
      type: String,
      required: true,
      default: 'general',
    },
    score: {
      type: Number,
      default: 0,
    },
    relevance: {
      type: Number,
      default: 0,
    },
    rawMetadata: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

trendSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

const Trend = mongoose.model('Trend', trendSchema);

module.exports = Trend;
