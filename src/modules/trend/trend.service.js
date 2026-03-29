const axios = require('axios');
const Trend = require('./trend.model');
const logger = require('../../config/logger');

/**
 * Fetch trends from Reddit subreddits
 * @param {Array<string>} subreddits - List of subreddits to fetch from
 * @returns {Promise<Array<Trend>>}
 */
const fetchRedditTrends = async (subreddits = ['javascript', 'reactjs', 'node', 'machinelearning', 'webdev']) => {
  const trends = [];

  for (const subreddit of subreddits) {
    try {
      logger.info(`Fetching trends from r/${subreddit}`);
      const response = await axios.get(`https://www.reddit.com/r/${subreddit}/top.json?t=day&limit=5`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      });

      const posts = response.data.data.children;

      for (const post of posts) {
        const { title, selftext, url, score, num_comments, permalink } = post.data;

        // Skip if already exists (using URL as unique identifier)
        const existingTrend = await Trend.findOne({ url: `https://www.reddit.com${permalink}` });
        if (existingTrend) continue;

        const trend = await Trend.create({
          title,
          source: 'reddit',
          summary: selftext.substring(0, 500), // Limit summary length
          url: `https://www.reddit.com${permalink}`,
          category: subreddit,
          score: score + num_comments, // Simple relevance score
          rawMetadata: {
            upvotes: score,
            comments: num_comments,
            originalUrl: url,
          },
        });

        trends.push(trend);
      }
    } catch (error) {
      logger.error(`Error fetching from r/${subreddit}: ${error.message}`);
    }
  }

  return trends;
};

/**
 * Get trends from database
 * @param {Object} filter - Query filter
 * @param {Object} options - Query options
 * @returns {Promise<Array<Trend>>}
 */
const queryTrends = async (filter = {}, options = { limit: 10, page: 1 }) => {
  const trends = await Trend.find(filter)
    .sort({ createdAt: -1 })
    .skip((options.page - 1) * options.limit)
    .limit(options.limit);
  return trends;
};

module.exports = {
  fetchRedditTrends,
  queryTrends,
};
