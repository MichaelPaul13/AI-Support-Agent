// middleware/tenant.js
require('dotenv').config();

function tenantMiddleware(req, _res, next) {
  // allow per-request tenant via header, else default
  req.tenantKey = (req.headers['x-tenant-key'] || process.env.DEFAULT_TENANT_KEY || 'default')
    .toString()
    .trim();
  next();
}

module.exports = { tenantMiddleware };
