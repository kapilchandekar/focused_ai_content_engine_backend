const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const httpStatus = require('http-status');
const { env } = require('./config/env');
const { errorConverter, errorHandler } = require('./common/middlewares/error.middleware');
const routes = require('./routes');

const app = express();

if (env !== 'test') {
  app.use(morgan('dev'));
}

// set security HTTP headers
app.use(helmet());

// parse json request body
app.use(express.json());

// parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// enable cors
app.use(cors());
app.options('*', cors());

// v1 api routes
app.use('/v1', routes);

// send back a 404 error for any unknown api request
app.use((req, res, next) => {
  const error = new Error('Not found');
  error.statusCode = httpStatus.NOT_FOUND;
  next(error);
});

// convert error to ApiError, if needed
app.use(errorConverter);

// handle error
app.use(errorHandler);

module.exports = app;
