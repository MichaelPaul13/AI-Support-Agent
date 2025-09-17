// middleware/usage.js
const Usage = require('../models/usage');

function usageLimiter() {
  const limit = parseInt(process.env.PLAN_CHAT_LIMIT || '1000', 10);

  return async function (req, res, next) {
    try {
      const tenantId = req.tenantKey || 'default';
      const month = new Date().toISOString().slice(0, 7); // "YYYY-MM"

      // Create or fetch this month's doc
      const doc = await Usage.findOneAndUpdate(
        { tenantId, month },
        { $setOnInsert: { count: 0 } },
        { upsert: true, new: true }
      );

      if (doc.count >= limit) {
        return res.status(429).json({
          error: 'Monthly chat limit reached for this tenant',
          limit
        });
      }

      // Count this chat
      await Usage.updateOne({ _id: doc._id }, { $inc: { count: 1 } });
      next();
    } catch (err) {
      console.error('usage limiter error:', err);
      next(); // don't block if tracking fails
    }
  };
}

module.exports = { usageLimiter };
