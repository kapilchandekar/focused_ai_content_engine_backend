const express = require('express');
const router = express.Router();
const ApiResponse = require('../common/utils/apiResponse');

// Health Check Route
router.get('/status', (req, res) => {
  res.status(200).json(ApiResponse.success(null, 'Server is healthy and connected!'));
});

// Import routes from modules
const trendRoutes = require('../modules/trend/trend.routes');
const contentRoutes = require('../modules/content/content.routes');
// const analyticsRoutes = require('../modules/analytics/analytics.routes'); 

const defaultRoutes = [
  {
    path: '/trends',
    route: trendRoutes,
  },
  {
    path: '/content',
    route: contentRoutes,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

module.exports = router;
