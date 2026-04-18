const express = require('express');
const router = express.Router();
const { getTrendingDeals, getCategoryDeals } = require('../services/serpapi');
const { cacheMiddleware } = require('../middleware/cache');

router.get('/trending', cacheMiddleware(7200), async (req, res) => {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey || apiKey === 'your_serpapi_key_here')
    return res.status(503).json({ error: 'SERPAPI_KEY not configured.' });
  try {
    const deals = await getTrendingDeals(apiKey);
    res.json({ deals, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[TRENDING]', err.message);
    res.status(500).json({ error: 'Failed to fetch trending deals.' });
  }
});

router.get('/category/:category', cacheMiddleware(3600), async (req, res) => {
  const { category } = req.params;
  const { sort } = req.query;
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey || apiKey === 'your_serpapi_key_here')
    return res.status(503).json({ error: 'SERPAPI_KEY not configured.' });
  try {
    let deals = await getCategoryDeals(category, apiKey);
    // Apply sort
    if (sort === 'price_asc')  deals.sort((a,b)=>(a.currentPrice||0)-(b.currentPrice||0));
    if (sort === 'price_desc') deals.sort((a,b)=>(b.currentPrice||0)-(a.currentPrice||0));
    if (sort === 'discount')   deals.sort((a,b)=>b.discount-a.discount);
    if (sort === 'rating')     deals.sort((a,b)=>(b.rating||0)-(a.rating||0));
    res.json({ category, deals, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[CATEGORY]', err.message);
    res.status(500).json({ error: 'Failed to fetch category.' });
  }
});

module.exports = router;
