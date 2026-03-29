const httpStatus = require('http-status');
const asyncHandler = require('../../common/utils/asyncHandler');
const ApiResponse = require('../../common/utils/apiResponse');
const contentService = require('./content.service');

const generateContent = asyncHandler(async (req, res) => {
  const { trendId, platforms, tone, maxLength, dryRun } = req.body || {};
  const items = await contentService.generateContentForTrend({
    trendId,
    platforms,
    tone,
    maxLength,
    dryRun,
  });
  res.status(httpStatus.OK).json(ApiResponse.success(items, 'Content generated'));
});

const getContent = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, platform, status } = req.query;
  const filter = {};
  if (platform) filter.platform = platform;
  if (status) filter.status = status;
  const items = await contentService.listContent(filter, { page: parseInt(page), limit: parseInt(limit) });
  res.status(httpStatus.OK).json(ApiResponse.success(items, 'Content retrieved'));
});

module.exports = {
  generateContent,
  getContent,
};
