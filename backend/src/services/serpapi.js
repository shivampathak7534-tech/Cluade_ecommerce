const axios = require('axios');
const SERPAPI_BASE = 'https://serpapi.com/search';

// Store detection by source name (SerpAPI returns "source" field, not domain in link)
const SOURCE_MAP = {
  // Amazon variations
  'amazon': { name:'Amazon', color:'#FF9900', logo:'🛒', domain:'amazon.in' },
  'amazon.in': { name:'Amazon', color:'#FF9900', logo:'🛒', domain:'amazon.in' },
  // Flipkart variations
  'flipkart': { name:'Flipkart', color:'#2874F0', logo:'🔵', domain:'flipkart.com' },
  'flipkart.com': { name:'Flipkart', color:'#2874F0', logo:'🔵', domain:'flipkart.com' },
  // Others
  'myntra': { name:'Myntra', color:'#FF3F6C', logo:'👗', domain:'myntra.com' },
  'croma': { name:'Croma', color:'#007CC2', logo:'⚡', domain:'croma.com' },
  'reliance digital': { name:'Reliance Digital', color:'#E11D48', logo:'📱', domain:'reliancedigital.in' },
  'tata cliq': { name:'Tata CLiQ', color:'#5B21B6', logo:'🏷️', domain:'tatacliq.com' },
  'tatacliq': { name:'Tata CLiQ', color:'#5B21B6', logo:'🏷️', domain:'tatacliq.com' },
  'ajio': { name:'AJIO', color:'#F59E0B', logo:'✨', domain:'ajio.com' },
  'nykaa': { name:'Nykaa', color:'#FC2779', logo:'💄', domain:'nykaa.com' },
  'snapdeal': { name:'Snapdeal', color:'#E23744', logo:'🔖', domain:'snapdeal.com' },
  'meesho': { name:'Meesho', color:'#570DF8', logo:'🛍️', domain:'meesho.com' },
  'jiomart': { name:'JioMart', color:'#0063BD', logo:'🏪', domain:'jiomart.com' },
  'bigbasket': { name:'BigBasket', color:'#84CC16', logo:'🥦', domain:'bigbasket.com' },
  'vijay sales': { name:'Vijay Sales', color:'#C0392B', logo:'🏬', domain:'vijaysales.com' },
  'boat': { name:'boAt Store', color:'#1E293B', logo:'🎧', domain:'boat-lifestyle.com' },
  'samsung': { name:'Samsung Shop', color:'#1428A0', logo:'📱', domain:'samsung.com' },
  'apple': { name:'Apple Store', color:'#555', logo:'🍎', domain:'apple.com' },
};

function getStoreInfo(item) {
  const source = (item.source || '').toLowerCase().trim();
  const link   = (item.link || item.product_link || '').toLowerCase();

  // 1. Try source field first (most reliable)
  for (const [key, info] of Object.entries(SOURCE_MAP)) {
    if (source === key || source.includes(key)) return { ...info };
  }

  // 2. Try link domain
  for (const [key, info] of Object.entries(SOURCE_MAP)) {
    if (link.includes(info.domain)) return { ...info };
  }

  // 3. Fallback: extract from source string
  const cleaned = (item.source || 'Store').replace(/\.(com|in|co\.in)/gi, '');
  return {
    name: cleaned.charAt(0).toUpperCase() + cleaned.slice(1),
    color: '#6B7280', logo: '🏪',
    domain: source.replace(/\s+/g, '') + '.com',
  };
}

function parsePrice(str) {
  if (!str) return null;
  const n = parseFloat(String(str).replace(/[₹$€£,\s]/g, '').replace(/\.00$/, '').trim());
  return isNaN(n) ? null : Math.round(n);
}

function buildBuyLink(item, storeInfo) {
  const domain = storeInfo.domain || '';
  const orig   = item.link || item.product_link || '';
  const title  = encodeURIComponent(item.title || '');

  if (domain === 'amazon.in') {
    const asin = orig.match(/\/dp\/([A-Z0-9]{10})/i);
    if (asin) return `https://www.amazon.in/dp/${asin[1]}`;
    return `https://www.amazon.in/s?k=${title}`;
  }
  if (domain === 'flipkart.com') {
    // Use direct link if it looks valid
    if (orig.includes('flipkart.com') && orig.startsWith('http')) return orig;
    return `https://www.flipkart.com/search?q=${title}`;
  }
  // All other stores: use original link if valid
  if (orig.startsWith('http')) return orig;
  return `https://www.google.co.in/search?q=${title}+buy+online`;
}

function calcDiscount(currentPrice, originalPrice) {
  // Only calculate if we have REAL MRP from the listing
  if (originalPrice && originalPrice > currentPrice && currentPrice > 0) {
    const discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
    return { discount, hasRealMRP: true };
  }
  // No MRP available — don't fake it
  return { discount: 0, hasRealMRP: false };
}

function normalizeProduct(item, index) {
  const storeInfo    = getStoreInfo(item);
  const currentPrice = parsePrice(item.price);
  const originalPrice = parsePrice(item.old_price) || parsePrice(item.original_price) || parsePrice(item.was_price);
  const { discount, hasRealMRP } = calcDiscount(currentPrice, originalPrice);
  const savings = hasRealMRP && originalPrice ? Math.max(0, originalPrice - currentPrice) : 0;

  return {
    id:           item.product_id || `p${index}_${Date.now()}`,
    title:        item.title || 'Product',
    description:  item.extensions ? item.extensions.join(' · ') : (item.snippet || ''),
    image:        item.thumbnail || null,
    currentPrice,
    originalPrice: hasRealMRP ? originalPrice : null,
    discount,
    hasRealMRP,
    savings,
    rating:       item.rating  ? parseFloat(item.rating)  : null,
    reviews:      item.reviews ? parseInt(String(item.reviews).replace(/,/g, '')) : null,
    store:        storeInfo,
    link:         buildBuyLink(item, storeInfo),
    delivery:     item.delivery || null,
    badge:        discount >= 40 ? 'HOT DEAL' : discount >= 20 ? 'GOOD DEAL' : null,
  };
}

function sortProducts(products, sort) {
  const arr = [...products];
  if (sort === 'price_asc')  return arr.sort((a,b) => (a.currentPrice||0) - (b.currentPrice||0));
  if (sort === 'price_desc') return arr.sort((a,b) => (b.currentPrice||0) - (a.currentPrice||0));
  if (sort === 'discount')   return arr.sort((a,b) => b.discount - a.discount);
  if (sort === 'rating')     return arr.sort((a,b) => (b.rating||0) - (a.rating||0));
  // Default: Amazon first, Flipkart second, then by discount
  return arr.sort((a,b) => {
    const pri = { 'amazon.in': 0, 'flipkart.com': 1 };
    const ap = pri[a.store?.domain] ?? 2;
    const bp = pri[b.store?.domain] ?? 2;
    if (ap !== bp) return ap - bp;
    return b.discount - a.discount;
  });
}

async function searchProducts(query, apiKey, sort = '') {
  if (!apiKey || apiKey === 'your_serpapi_key_here') throw new Error('SERPAPI_KEY not configured');

  const { data } = await axios.get(SERPAPI_BASE, {
    params: {
      engine: 'google_shopping',
      q: query,
      api_key: apiKey,
      gl: 'in',
      hl: 'en',
      google_domain: 'google.co.in',
      num: 40,
    },
    timeout: 20000,
  });

  if (data.error) throw new Error(data.error);

  // Log first item to debug store detection
  if (data.shopping_results?.length) {
    const first = data.shopping_results[0];
    console.log(`[DEBUG] First result: source="${first.source}", link="${(first.link||'').substring(0,60)}"`);
  }

  const products = (data.shopping_results || []).map((item, i) => normalizeProduct(item, i));
  return sortProducts(products, sort);
}

async function getSimilarProducts(title, apiKey, excludeId) {
  const kw = title.split(' ').slice(0, 4).join(' ');
  const results = await searchProducts(kw, apiKey);
  return results.filter(p => p.id !== excludeId).slice(0, 8);
}

async function getTrendingDeals(apiKey) {
  try {
    const r = await searchProducts('best deals electronics India', apiKey);
    return r.slice(0, 12);
  } catch { return []; }
}

async function getCategoryDeals(category, apiKey, sort = '') {
  const Q = {
    mobiles: 'smartphone mobile phone India',
    laptops: 'laptop notebook India',
    audio: 'earphones headphones TWS India',
    tv: 'smart TV LED India',
    tablets: 'tablet iPad India',
    cameras: 'camera DSLR mirrorless India',
    appliances: 'home appliances washing machine refrigerator India',
    kitchen: 'kitchen appliances cookware India',
    fashion: 'clothing t-shirt shirt India',
    shoes: 'shoes sneakers footwear India',
    bags: 'bags backpack handbag India',
    watches: 'watch smartwatch India',
    jewellery: 'jewellery gold silver India',
    gaming: 'gaming mouse keyboard headset India',
    sports: 'sports fitness gym equipment India',
    beauty: 'beauty skincare face cream India',
    health: 'health supplements vitamins India',
    baby: 'baby products diapers India',
    books: 'books bestseller India',
    toys: 'toys games kids India',
    stationery: 'stationery office supplies pen notebook India',
    furniture: 'furniture sofa chair table India',
    grocery: 'grocery food staples India',
    petcare: 'pet food dog cat India',
    automotive: 'car accessories India',
    tools: 'power tools drill India',
    cleaning: 'cleaning products India',
    medical: 'medical devices blood pressure monitor India',
  };
  const q = Q[category] || `${category} India`;
  return searchProducts(q, apiKey, sort);
}

module.exports = { searchProducts, getSimilarProducts, getTrendingDeals, getCategoryDeals, sortProducts };
