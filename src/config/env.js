const dotenv = require('dotenv');
const path = require('path');
const Joi = require('joi');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const envVarsSchema = Joi.object()
  .keys({
    NODE_ENV: Joi.string().valid('production', 'development', 'test').required(),
    PORT: Joi.number().default(5000),
    MONGO_URI: Joi.string().required().description('Mongo DB connection string'),
    REDIS_HOST: Joi.string().required().description('Redis host'),
    REDIS_PORT: Joi.number().default(6379),
    AI_PROVIDER: Joi.string().valid('openai', 'gemini').default('openai'),
    OPENAI_API_KEY: Joi.when('AI_PROVIDER', {
      is: 'openai',
      then: Joi.string().required(),
      otherwise: Joi.string().allow(''),
    }),
    GEMINI_API_KEY: Joi.when('AI_PROVIDER', {
      is: 'gemini',
      then: Joi.string().required(),
      otherwise: Joi.string().allow(''),
    }),
    GEMINI_MODEL: Joi.string().default('gemini-1.5-flash'),
    JWT_SECRET: Joi.string().required().description('JWT secret key'),
  })
  .unknown();

const { value: envVars, error } = envVarsSchema.prefs({ errors: { label: 'key' } }).validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

module.exports = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  mongoose: {
    url: envVars.MONGO_URI,
    options: {
      // mongoose 6+ doesn't need these options
    },
  },
  redis: {
    host: envVars.REDIS_HOST,
    port: envVars.REDIS_PORT,
  },
  provider: envVars.AI_PROVIDER,
  openai: {
    apiKey: envVars.OPENAI_API_KEY,
  },
  gemini: {
    apiKey: envVars.GEMINI_API_KEY,
    model: envVars.GEMINI_MODEL,
  },
  jwt: {
    secret: envVars.JWT_SECRET,
  },
};
