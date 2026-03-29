const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    body: {
      type: String,
      required: true,
    },
    platform: {
      type: String,
      required: true,
      enum: ['linkedin', 'twitter'],
    },
    status: {
      type: String,
      enum: ['draft', 'generated', 'refined', 'approved', 'scheduled', 'posted', 'failed'],
      default: 'draft',
    },
    trendId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trend',
    },
    scheduledAt: {
      type: Date,
    },
    postedAt: {
      type: Date,
    },
    aiMetadata: {
      model: String,
      prompt: String,
      tokensUsed: Number,
    },
    engagement: {
      likes: { type: Number, default: 0 },
      shares: { type: Number, default: 0 },
      comments: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

// Add a plugin that converts mongoose to json
contentSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

const Content = mongoose.model('Content', contentSchema);

module.exports = Content;
