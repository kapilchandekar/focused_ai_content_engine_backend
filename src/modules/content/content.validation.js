const Joi = require('joi');

const objectId = Joi.string().length(24).hex();

const generateContent = {
  body: Joi.object({
    trendId: objectId.required(),
    platforms: Joi.array().items(Joi.string().valid('linkedin', 'twitter')).min(1),
    tone: Joi.string(),
    maxLength: Joi.number().min(100).max(1000),
    dryRun: Joi.boolean(),
  }),
};

const getContent = {
  query: Joi.object({
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100),
    platform: Joi.string().valid('linkedin', 'twitter'),
    status: Joi.string().valid('draft', 'generated', 'refined', 'approved', 'scheduled', 'posted', 'failed'),
  }),
};

module.exports = {
  generateContent,
  getContent,
};
