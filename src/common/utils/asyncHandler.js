/**
 * @desc    Used to wrap async express route handlers to catch any errors and pass them to the next middleware
 * @param   {Function} fn - The async function to wrap
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
