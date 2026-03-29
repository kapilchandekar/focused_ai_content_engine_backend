const httpStatus = require('http-status');
const asyncHandler = require('../../common/utils/asyncHandler');
const ApiResponse = require('../../common/utils/apiResponse');
const trendService = require('./trend.service');

const fetchTrends = asyncHandler(async (req, res) => {
  const { subreddits } = req.query;
  const subredditsList = subreddits ? subreddits.split(',') : undefined;
  
  const trends = await trendService.fetchRedditTrends(subredditsList);
  
  res.status(httpStatus.OK).json(
    ApiResponse.success(trends, `${trends.length} new trends fetched and saved successfully!`)
  );
});

const getTrends = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, category } = req.query;
  const filter = category ? { category } : {};
  
  const trends = await trendService.queryTrends(filter, { 
    page: parseInt(page), 
    limit: parseInt(limit) 
  });
  
  res.status(httpStatus.OK).json(
    ApiResponse.success(trends, 'Trends retrieved successfully')
  );
});

module.exports = {
  fetchTrends,
  getTrends,
};
