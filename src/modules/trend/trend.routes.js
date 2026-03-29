const express = require('express');
const trendController = require('./trend.controller');

const router = express.Router();

router.get('/', trendController.getTrends);
router.post('/fetch', trendController.fetchTrends);

module.exports = router;
