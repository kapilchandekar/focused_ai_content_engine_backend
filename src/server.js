const app = require('./app');
const { port } = require('./config/env');
const connectDB = require('./config/db');
const logger = require('./config/logger');

let server;

const startServer = async () => {
  await connectDB();
  server = app.listen(port, () => {
    logger.info(`Listening to port ${port}`);
  });
};

const exitHandler = () => {
  if (server) {
    server.close(() => {
      logger.info('Server closed');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

const unexpectedErrorHandler = (error) => {
  logger.error(error);
  exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', () => {
  logger.info('SIGTERM received');
  if (server) {
    server.close();
  }
});

startServer();
