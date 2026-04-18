const NodeCache = require('node-cache');

// TTL from env or default 1 hour
const TTL = parseInt(process.env.CACHE_TTL) || 3600;
const cache = new NodeCache({ stdTTL: TTL, checkperiod: 120 });

/**
 * Middleware that caches responses by request URL + query params
 */
function cacheMiddleware(customTTL) {
  return (req, res, next) => {
    const key = `${req.method}:${req.originalUrl}`;
    const cached = cache.get(key);

    if (cached !== undefined) {
      console.log(`[CACHE HIT] ${key}`);
      return res.json({ ...cached, cached: true });
    }

    // Override res.json to also cache the response
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200 && body && !body.error) {
        cache.set(key, body, customTTL || TTL);
        console.log(`[CACHE SET] ${key} (${customTTL || TTL}s)`);
      }
      return originalJson(body);
    };

    next();
  };
}

function getCacheStats() {
  return cache.getStats();
}

function clearCache() {
  cache.flushAll();
}

module.exports = { cacheMiddleware, getCacheStats, clearCache };
