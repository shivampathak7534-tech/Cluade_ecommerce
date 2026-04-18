const express = require('express');
const router  = express.Router();
const { searchProducts, getSimilarProducts, sortProducts } = require('../services/serpapi');
const { cacheMiddleware } = require('../middleware/cache');

router.get('/', cacheMiddleware(3600), async (req, res) => {
  const { q, sort } = req.query;
  if (!q || q.trim().length < 2) return res.status(400).json({ error: 'Query too short.' });
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey || apiKey === 'your_serpapi_key_here')
    return res.status(503).json({ error: 'SERPAPI_KEY not configured. Add it to backend/.env' });

  try {
    const products   = await searchProducts(q.trim(), apiKey, sort || '');
    const withPrice  = products.filter(p => p.currentPrice);
    const bestPrice  = withPrice.length ? Math.min(...withPrice.map(p => p.currentPrice)) : null;
    const bestDeal   = withPrice.find(p => p.currentPrice === bestPrice) || null;

    console.log(`[SEARCH] "${q}" → ${products.length} total | amazon:${products.filter(p=>p.store?.domain==='amazon.in').length} | flipkart:${products.filter(p=>p.store?.domain==='flipkart.com').length}`);

    res.json({
      query:    q.trim(),
      total:    products.length,
      bestPrice, bestDeal,
      amazon:   products.filter(p => p.store?.domain === 'amazon.in'),
      flipkart: products.filter(p => p.store?.domain === 'flipkart.com'),
      others:   products.filter(p => p.store?.domain !== 'amazon.in' && p.store?.domain !== 'flipkart.com'),
      all:      products,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[SEARCH ERROR]', err.message);
    if (err.message.includes('not configured')) return res.status(503).json({ error: err.message });
    if (err.message.includes('Invalid'))        return res.status(401).json({ error: err.message });
    if (err.message.includes('Rate limit'))     return res.status(429).json({ error: err.message });
    res.status(500).json({ error: 'Search failed. Try again.' });
  }
});

router.get('/similar', cacheMiddleware(7200), async (req, res) => {
  const { title, exclude } = req.query;
  if (!title) return res.status(400).json({ error: 'title required' });
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey || apiKey === 'your_serpapi_key_here')
    return res.status(503).json({ error: 'SERPAPI_KEY not configured' });
  try {
    const similar = await getSimilarProducts(title, apiKey, exclude);
    res.json({ similar, total: similar.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch similar products.' });
  }
});

module.exports = router;
