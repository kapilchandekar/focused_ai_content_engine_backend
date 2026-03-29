const mongoose = require('mongoose');
const { mongoose: mongooseConfig } = require('./env');
const logger = require('./logger');

const connectDB = async () => {
  try {
    await mongoose.connect(mongooseConfig.url, mongooseConfig.options);
    logger.info('Connected to MongoDB');
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
