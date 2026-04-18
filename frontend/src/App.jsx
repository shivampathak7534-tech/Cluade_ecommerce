import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from './utils/api.js';
import { history, fmt, stars } from './utils/helpers.js';
import { useToast } from './hooks/useToast.jsx';
import { useWishlist } from './hooks/useWishlist.js';
import ProductCard from './components/ProductCard.jsx';
import ComparePanel from './components/ComparePanel.jsx';
import WishlistDrawer from './components/WishlistDrawer.jsx';
import { SkeletonGrid, SkeletonCompare } from './components/Skeleton.jsx';

const CATEGORIES = [
  {id:'mobiles',label:'Mobiles',icon:'📱'},{id:'laptops',label:'Laptops',icon:'💻'},
  {id:'audio',label:'Audio',icon:'🎧'},{id:'tv',label:'TVs',icon:'📺'},
  {id:'tablets',label:'Tablets',icon:'📲'},{id:'cameras',label:'Cameras',icon:'📷'},
  {id:'appliances',label:'Appliances',icon:'🍳'},{id:'kitchen',label:'Kitchen',icon:'🥘'},
  {id:'fashion',label:'Fashion',icon:'👗'},{id:'shoes',label:'Footwear',icon:'👟'},
  {id:'bags',label:'Bags',icon:'👜'},{id:'watches',label:'Watches',icon:'⌚'},
  {id:'jewellery',label:'Jewellery',icon:'💍'},{id:'gaming',label:'Gaming',icon:'🎮'},
  {id:'sports',label:'Sports',icon:'🏋️'},{id:'beauty',label:'Beauty',icon:'💄'},
  {id:'health',label:'Health',icon:'💊'},{id:'baby',label:'Baby',icon:'🍼'},
  {id:'books',label:'Books',icon:'📚'},{id:'toys',label:'Toys',icon:'🧸'},
  {id:'stationery',label:'Stationery',icon:'✏️'},{id:'furniture',label:'Furniture',icon:'🛋️'},
  {id:'grocery',label:'Grocery',icon:'🛒'},{id:'petcare',label:'Pet Care',icon:'🐾'},
  {id:'automotive',label:'Automotive',icon:'🚗'},{id:'tools',label:'Tools',icon:'🔧'},
  {id:'cleaning',label:'Cleaning',icon:'🧹'},{id:'medical',label:'Medical',icon:'🩺'},
];

const SORT_OPTIONS = [
  {value:'',label:'Relevance'},{value:'price_asc',label:'Price: Low → High'},
  {value:'price_desc',label:'Price: High → Low'},{value:'discount',label:'Best Discount'},
  {value:'rating',label:'Top Rated'},
];

// Multi-select store filters
const STORE_FILTERS = [
  {id:'amazon',   label:'🛒 Amazon'},
  {id:'flipkart', label:'🔵 Flipkart'},
  {id:'others',   label:'🏪 Others'},
];

// Multi-select discount filters
const DISC_FILTERS = [
  {id:'d10', label:'10%+ off', min:10},
  {id:'d25', label:'25%+ off', min:25},
  {id:'d40', label:'40%+ off', min:40},
];

const FB = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' font-size='64'%3E📦%3C/text%3E%3C/svg%3E";

// ── Product Modal ─────────────────────────────────────────────────────────
function ProductModal({ product, onClose, onWishlist, inWishlist, onSearch }) {
  const [similar,setSimilar]=[useState([]),useState([])][0];
  const [simLoading,setSimLoading]=useState(true);
  const [imgSrc,setImgSrc]=useState(product.image||FB);
  const [sim,setSim]=useState([]);

  useEffect(()=>{
    setSimLoading(true);
    api.similar(product.title, product.id)
      .then(d=>setSim(d.similar||[]))
      .catch(()=>setSim([]))
      .finally(()=>setSimLoading(false));
  },[product.id]);

  const { store,title,currentPrice,originalPrice,discount,hasRealMRP,savings,rating,reviews,link,description } = product;
  const isAmazon   = store?.domain==='amazon.in';
  const isFlipkart = store?.domain==='flipkart.com';
  const btnBg    = isAmazon?'#FF9900':isFlipkart?'#2874F0':store?.color||'#333';
  const btnColor = isAmazon?'#000':'#fff';

  return (
    <div onClick={e=>{if(e.target===e.currentTarget)onClose();}}
      style={{position:'fixed',inset:0,background:'rgba(0,0,0,.65)',zIndex:300,display:'flex',alignItems:'flex-start',justifyContent:'center',padding:16,overflowY:'auto'}}>
      <div style={{background:'var(--surface)',borderRadius:12,maxWidth:820,width:'100%',marginTop:20,marginBottom:20,boxShadow:'0 24px 80px rgba(0,0,0,.3)',color:'var(--text)'}}>
        {/* Header */}
        <div style={{padding:'14px 20px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <span style={{fontWeight:800,fontSize:14,color:store?.color||'var(--text)'}}>{store?.logo} {store?.name}</span>
          <button onClick={onClose} style={{background:'var(--bg)',border:'none',borderRadius:'50%',width:32,height:32,cursor:'pointer',fontSize:16,color:'var(--text)'}}>✕</button>
        </div>

        {/* Main grid */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr'}}>
          <div style={{padding:24,background:'var(--surface2)',display:'flex',alignItems:'center',justifyContent:'center',borderRight:'1px solid var(--border)',minHeight:280,position:'relative'}}>
            <img src={imgSrc} alt={title} onError={()=>setImgSrc(FB)}
              style={{maxWidth:'100%',maxHeight:260,objectFit:'contain',borderRadius:8}}/>
            {discount>0&&hasRealMRP&&(
              <div style={{position:'absolute',top:12,left:12,background:discount>=40?'#DC2626':'#EA580C',color:'#fff',fontWeight:800,fontSize:14,padding:'4px 10px',borderRadius:5}}>
                -{discount}%
              </div>
            )}
          </div>

          <div style={{padding:24}}>
            <div style={{fontSize:16,fontWeight:700,lineHeight:1.4,marginBottom:10}}>{title}</div>
            {rating&&(
              <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:12,fontSize:13}}>
                <span style={{color:'#F59E0B'}}>{stars(rating)}</span>
                <strong>{rating}</strong>
                {reviews&&<span style={{color:'var(--text3)'}}>({reviews.toLocaleString('en-IN')} reviews)</span>}
              </div>
            )}

            <div style={{background:'var(--surface2)',border:'1.5px solid var(--border)',borderRadius:8,padding:'12px 16px',marginBottom:14}}>
              <div style={{fontSize:28,fontWeight:800}}>{fmt(currentPrice)}</div>
              <div style={{display:'flex',alignItems:'center',gap:8,marginTop:4,flexWrap:'wrap'}}>
                {hasRealMRP&&originalPrice&&originalPrice>currentPrice&&(
                  <span style={{fontSize:14,color:'var(--text3)',textDecoration:'line-through'}}>{fmt(originalPrice)}</span>
                )}
                {discount>0&&hasRealMRP&&(
                  <span style={{background:'#16A34A',color:'#fff',fontSize:12,fontWeight:800,padding:'2px 8px',borderRadius:12}}>
                    -{discount}% off
                  </span>
                )}
              </div>
              {savings>0&&hasRealMRP&&<div style={{fontSize:13,fontWeight:700,color:'#16A34A',marginTop:4}}>You save {fmt(savings)}!</div>}
            </div>

            {description&&<div style={{fontSize:13,color:'var(--text2)',marginBottom:14,lineHeight:1.6}}>{description}</div>}

            <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:16,fontSize:12}}>
              <span style={{background:'#EFF6FF',color:'#1D4ED8',padding:'4px 10px',borderRadius:6,fontWeight:600}}>🚚 Free Delivery</span>
              <span style={{background:'#F0FDF4',color:'#166534',padding:'4px 10px',borderRadius:6,fontWeight:600}}>✅ In Stock</span>
              <span style={{background:'#FFF7ED',color:'#9A3412',padding:'4px 10px',borderRadius:6,fontWeight:600}}>🔄 Easy Returns</span>
            </div>

            <div style={{display:'flex',gap:10}}>
              <a href={link} target="_blank" rel="noopener noreferrer"
                style={{flex:1,padding:'12px 0',display:'flex',alignItems:'center',justifyContent:'center',gap:6,
                  background:btnBg,color:btnColor,borderRadius:8,fontWeight:800,fontSize:14,textDecoration:'none'}}>
                {store?.logo} Buy on {store?.name}
              </a>
              <button onClick={()=>onWishlist(product)}
                style={{padding:'12px 14px',border:'1.5px solid var(--border)',borderRadius:8,
                  background:inWishlist?'#FFF0F0':'var(--surface)',cursor:'pointer',fontSize:18}}>
                {inWishlist?'❤️':'🤍'}
              </button>
            </div>
          </div>
        </div>

        {/* Similar products */}
        <div style={{padding:'16px 20px',borderTop:'1px solid var(--border)'}}>
          <div style={{fontWeight:800,fontSize:16,marginBottom:12}}>🔍 Similar Products</div>
          {simLoading?(
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:10}}>
              {[...Array(4)].map((_,i)=>(
                <div key={i} className="skeleton" style={{borderRadius:8,height:180}}/>
              ))}
            </div>
          ):sim.length>0?(
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:10}}>
              {sim.map((p,i)=>(
                <div key={p.id||i}
                  onClick={()=>{onClose();setTimeout(()=>onSearch(p.title.split(' ').slice(0,4).join(' ')),100);}}
                  style={{background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:8,overflow:'hidden',cursor:'pointer',transition:'all .2s'}}
                  onMouseOver={e=>e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,.1)'}
                  onMouseOut={e=>e.currentTarget.style.boxShadow='none'}>
                  <div style={{position:'relative',padding:10,background:'var(--surface)',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',minHeight:100}}>
                    <img src={p.image||FB} alt={p.title} onError={e=>e.target.src=FB}
                      style={{maxWidth:'100%',maxHeight:80,objectFit:'contain'}}/>
                    {p.discount>0&&p.hasRealMRP&&(
                      <span style={{position:'absolute',top:5,left:5,background:p.discount>=30?'#DC2626':'#EA580C',color:'#fff',fontSize:9,fontWeight:800,padding:'2px 5px',borderRadius:3}}>
                        -{p.discount}%
                      </span>
                    )}
                  </div>
                  <div style={{padding:'8px 10px'}}>
                    <div style={{fontSize:11,fontWeight:600,lineHeight:1.4,marginBottom:3,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{p.title}</div>
                    <div style={{fontSize:13,fontWeight:800}}>{fmt(p.currentPrice)}</div>
                    {p.discount>0&&p.hasRealMRP&&<div style={{fontSize:10,color:'#16A34A',fontWeight:700}}>{p.discount}% off</div>}
                    <div style={{fontSize:10,color:p.store?.color,fontWeight:600,marginTop:2}}>{p.store?.logo} {p.store?.name}</div>
                  </div>
                </div>
              ))}
            </div>
          ):(
            <div style={{color:'var(--text3)',fontSize:13}}>No similar products found.</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [inputVal,setInputVal]           = useState('');
  const [query,setQuery]                 = useState('');
  const [sort,setSort]                   = useState('');
  // Multi-select: sets of IDs
  const [storeFilters,setStoreFilters]   = useState(new Set());
  const [discFilters,setDiscFilters]     = useState(new Set());
  // Price range
  const [minPrice,setMinPrice]           = useState('');
  const [maxPrice,setMaxPrice]           = useState('');
  const [priceApplied,setPriceApplied]   = useState(false);
  const [results,setResults]             = useState(null);
  const [trending,setTrending]           = useState([]);
  const [loading,setLoading]             = useState(false);
  const [trendLoading,setTrendLoading]   = useState(false);
  const [error,setError]                 = useState(null);
  const [apiReady,setApiReady]           = useState(true);
  const [wishlistOpen,setWishlistOpen]   = useState(false);
  const [selectedProduct,setSelectedProduct] = useState(null);
  const [activeCategory,setActiveCategory]   = useState(null);
  const [searchHistory,setSearchHistory]     = useState(()=>history.get());
  const [darkMode,setDarkMode]           = useState(()=>localStorage.getItem('dh_theme')==='dark');

  const { toast, Toast } = useToast();
  const { items:wishItems, toggle:toggleWish, has:inWish, count:wishCount } = useWishlist();

  // Apply dark mode
  useEffect(()=>{
    document.documentElement.setAttribute('data-theme', darkMode?'dark':'light');
    localStorage.setItem('dh_theme', darkMode?'dark':'light');
  },[darkMode]);

  useEffect(()=>{
    api.health().then(d=>setApiReady(d.apiKeyConfigured)).catch(()=>setApiReady(false));
    loadTrending();
  },[]);

  async function loadTrending() {
    setTrendLoading(true);
    try { const d=await api.trending(); setTrending(d.deals||[]); }
    catch{}
    finally{ setTrendLoading(false); }
  }

  // ── Filter helpers ────────────────────────────────────────────────────
  function toggleSetFilter(set,setFn,id) {
    setFn(prev=>{
      const next=new Set(prev);
      next.has(id)?next.delete(id):next.add(id);
      return next;
    });
  }

  // Apply all client-side filters to a products array
  function applyClientFilters(prods) {
    let arr=[...prods];

    // Store filter (multi-select)
    if (storeFilters.size>0) {
      arr=arr.filter(p=>{
        const d=p.store?.domain||'';
        if (storeFilters.has('amazon')   && d==='amazon.in')    return true;
        if (storeFilters.has('flipkart') && d==='flipkart.com') return true;
        if (storeFilters.has('others')   && d!=='amazon.in' && d!=='flipkart.com') return true;
        return false;
      });
    }

    // Discount filter (multi-select — OR logic: show product if it meets ANY selected)
    if (discFilters.size>0) {
      const minDisc=Math.min(...[...discFilters].map(id=>DISC_FILTERS.find(d=>d.id===id)?.min||0));
      arr=arr.filter(p=>p.hasRealMRP && p.discount>=minDisc);
    }

    // Price range filter
    if (priceApplied) {
      const mn=parseFloat(minPrice)||0;
      const mx=parseFloat(maxPrice)||Infinity;
      arr=arr.filter(p=>p.currentPrice && p.currentPrice>=mn && p.currentPrice<=mx);
    }

    return arr;
  }

  // ── Sort ──────────────────────────────────────────────────────────────
  function clientSort(arr, s) {
    const a=[...arr];
    if (s==='price_asc')  return a.sort((x,y)=>(x.currentPrice||0)-(y.currentPrice||0));
    if (s==='price_desc') return a.sort((x,y)=>(y.currentPrice||0)-(x.currentPrice||0));
    if (s==='discount')   return a.sort((x,y)=>y.discount-x.discount);
    if (s==='rating')     return a.sort((x,y)=>(y.rating||0)-(x.rating||0));
    return a;
  }

  // ── Grid products = all products → client filter → client sort ────────
  const gridProducts = (() => {
    if (!results) return [];
    const filtered = applyClientFilters(results.all||[]);
    return clientSort(filtered, sort);
  })();

  // ── Search ────────────────────────────────────────────────────────────
  const doSearch = useCallback(async(q)=>{
    const t=(q||'').trim(); if (!t) return;
    setQuery(t); setInputVal(t);
    setLoading(true); setError(null); setResults(null);
    setActiveCategory(null); setSelectedProduct(null);
    history.add(t); setSearchHistory(history.get());
    try {
      const data=await api.search(t,''); // sort done client-side
      setResults(data);
    } catch(err){ setError(err.message||'Search failed.'); }
    finally{ setLoading(false); }
  },[]);

  // ── Category ──────────────────────────────────────────────────────────
  const doCategory = useCallback(async(cat)=>{
    setActiveCategory(cat.id); setQuery(''); setInputVal('');
    setLoading(true); setError(null); setResults(null); setSelectedProduct(null);
    try {
      const data=await api.category(cat.id,'');
      const all=data.deals||[];
      const withPrice=all.filter(p=>p.currentPrice);
      const bestPrice=withPrice.length?Math.min(...withPrice.map(p=>p.currentPrice)):null;
      setResults({
        query:cat.label, total:all.length, all,
        amazon:   all.filter(p=>p.store?.domain==='amazon.in'),
        flipkart: all.filter(p=>p.store?.domain==='flipkart.com'),
        others:   all.filter(p=>p.store?.domain!=='amazon.in'&&p.store?.domain!=='flipkart.com'),
        bestPrice, bestDeal:null,
      });
    } catch(err){ setError(err.message||'Failed to load.'); }
    finally{ setLoading(false); }
  },[]);

  function handleWish(product) {
    const added=toggleWish(product);
    toast(added?'Added to wishlist!':'Removed from wishlist', added?'❤️':'💔');
  }

  const hasResults = results&&!loading&&!error;
  const activeCat  = CATEGORIES.find(c=>c.id===activeCategory);

  return (
    <div>
      {/* ── HEADER ───────────────────────────────────────────────────── */}
      <header className="header">
        <div className="header-inner">
          <div className="logo" onClick={()=>{setResults(null);setQuery('');setInputVal('');setActiveCategory(null);}}>
            <span className="logo-emoji">🔥</span>
            <div>
              <div className="logo-text">DealHunter</div>
              <div className="logo-sub">Amazon · Flipkart · 50+ stores</div>
            </div>
          </div>

          <div className="search-bar">
            <input type="text" value={inputVal} onChange={e=>setInputVal(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&doSearch(inputVal)}
              placeholder="Search products… e.g. iPhone 15, boAt earbuds, washing machine"
              autoComplete="off"/>
            <button className="search-btn" onClick={()=>doSearch(inputVal)}>🔍</button>
          </div>

          <div className="header-actions">
            <button className="theme-toggle" onClick={()=>setDarkMode(d=>!d)}>
              {darkMode?'☀️ Light':'🌙 Dark'}
            </button>
            <button className="hbtn" onClick={()=>setWishlistOpen(true)}>
              ❤️ {wishCount>0&&<span className="count">{wishCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* ── CATEGORIES NAV ───────────────────────────────────────────── */}
      <nav className="subnav">
        <div className="subnav-inner">
          {CATEGORIES.map(cat=>(
            <button key={cat.id} className={`subnav-item${activeCategory===cat.id?' active':''}`}
              onClick={()=>doCategory(cat)}>{cat.icon} {cat.label}</button>
          ))}
        </div>
      </nav>

      <main>
        {!apiReady&&(
          <div className="container">
            <div className="setup-banner">
              <div className="setup-banner-icon">⚠️</div>
              <div>
                <h3>SerpAPI key not configured</h3>
                <p>
                  1. Sign up free at <a href="https://serpapi.com" target="_blank" rel="noreferrer">serpapi.com</a> (100 free searches/month)<br/>
                  2. Add to <code>backend/.env</code>: <code>SERPAPI_KEY=your_key_here</code><br/>
                  3. Restart backend: <code>cd backend &amp;&amp; npm start</code>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── HOME ─────────────────────────────────────────────────── */}
        {!query&&!activeCategory&&!loading&&(
          <>
            <div className="compare-banner">
              <h1>Compare prices on <span className="a">Amazon</span> vs <span className="f">Flipkart</span> & more</h1>
              <p>Real-time prices across 50+ Indian stores — see who has the best deal instantly</p>
              <div className="store-pills">
                {['🛒 Amazon.in','🔵 Flipkart','⚡ Croma','🏷️ Tata CLiQ','👗 Myntra','✨ AJIO','💄 Nykaa','🏪 JioMart','🔖 Snapdeal','🛍️ Meesho'].map(s=>(
                  <span className="store-pill" key={s}>{s}</span>
                ))}
              </div>
            </div>
            <div className="container">
              {searchHistory.length>0&&(
                <div style={{marginTop:20}}>
                  <div className="section-header">
                    <div className="section-title">🕐 Recent Searches</div>
                    <button onClick={()=>{history.clear();setSearchHistory([]);}} style={{fontSize:12,color:'var(--text3)',background:'none',border:'none',cursor:'pointer'}}>Clear</button>
                  </div>
                  <div className="cat-strip">
                    {searchHistory.map(q=>(
                      <button key={q} className="cat-chip" onClick={()=>doSearch(q)}>🕐 {q}</button>
                    ))}
                  </div>
                </div>
              )}
              <div className="section-header" style={{marginTop:20}}>
                <div className="section-title">🔥 Trending Deals</div>
                <span className="section-count">Live from Google Shopping</span>
              </div>
              {trendLoading&&<SkeletonGrid count={8}/>}
              {!trendLoading&&trending.length>0&&(
                <div className="product-grid">
                  {trending.map((p,i)=>(
                    <ProductCard key={p.id||i} product={p} delay={i*.05}
                      onWishlist={handleWish} inWishlist={inWish(p.id)}
                      onSelect={setSelectedProduct}/>
                  ))}
                </div>
              )}
              {!trendLoading&&!trending.length&&(
                <div className="state-box">
                  <div className="state-icon">🔍</div>
                  <div className="state-title">Search for any product above</div>
                  <div className="state-msg">We compare real-time prices across Amazon, Flipkart and 50+ Indian stores.</div>
                </div>
              )}
            </div>
          </>
        )}

        {loading&&(
          <div className="container" style={{marginTop:20}}>
            <SkeletonCompare/>
            <div style={{marginTop:20}}><SkeletonGrid count={8}/></div>
          </div>
        )}

        {error&&!loading&&(
          <div className="container">
            <div className="state-box">
              <div className="state-icon">⚠️</div>
              <div className="state-title">Something went wrong</div>
              <div className="state-msg">{error}</div>
              <button className="state-btn"
                onClick={()=>query?doSearch(query):activeCat&&doCategory(activeCat)}>
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* ── RESULTS ─────────────────────────────────────────────── */}
        {hasResults&&(
          <div className="container" style={{marginTop:16}}>

            {/* Compare panel */}
            <ComparePanel amazon={results.amazon} flipkart={results.flipkart}
              bestPrice={results.bestPrice} onSelect={setSelectedProduct}/>

            {/* Best deal callout */}
            {results.bestDeal&&(
              <div style={{background:'linear-gradient(135deg,#F0FDF4,#DCFCE7)',border:'1.5px solid #86EFAC',borderRadius:8,padding:'14px 18px',marginBottom:20,display:'flex',alignItems:'center',gap:14,flexWrap:'wrap'}}>
                <div style={{fontSize:32}}>🏆</div>
                <div>
                  <div style={{fontWeight:800,fontSize:14,color:'#14532D',marginBottom:2}}>Lowest Price Found</div>
                  <div style={{fontSize:13,color:'#166534'}}>
                    <strong>{fmt(results.bestPrice)}</strong> on <strong>{results.bestDeal.store?.name}</strong> — {results.bestDeal.title}
                    {results.bestDeal.discount>0&&results.bestDeal.hasRealMRP&&(
                      <span style={{marginLeft:8,background:'#16A34A',color:'#fff',fontSize:11,fontWeight:800,padding:'2px 7px',borderRadius:12}}>-{results.bestDeal.discount}%</span>
                    )}
                  </div>
                </div>
                <a href={results.bestDeal.link} target="_blank" rel="noopener noreferrer"
                  style={{marginLeft:'auto',padding:'8px 18px',background:'#16A34A',color:'#fff',borderRadius:6,fontWeight:700,fontSize:13,textDecoration:'none'}}>
                  Get This Deal →
                </a>
              </div>
            )}

            {/* ── FILTER BAR ─────────────────────────────────────── */}
            <div className="filter-bar">

              {/* Store multi-select */}
              <span className="filter-label">Store</span>
              {STORE_FILTERS.map(f=>(
                <button key={f.id}
                  className={`filter-chip${storeFilters.has(f.id)?' active':''}`}
                  onClick={()=>toggleSetFilter(storeFilters,setStoreFilters,f.id)}>
                  {f.label}
                  {(() => {
                    if (f.id==='amazon'   && results.amazon)   return ` (${results.amazon.length})`;
                    if (f.id==='flipkart' && results.flipkart) return ` (${results.flipkart.length})`;
                    if (f.id==='others'   && results.others)   return ` (${results.others.length})`;
                    return '';
                  })()}
                </button>
              ))}

              <div className="filter-sep"/>

              {/* Discount multi-select */}
              <span className="filter-label">Discount</span>
              {DISC_FILTERS.map(f=>(
                <button key={f.id}
                  className={`filter-chip${discFilters.has(f.id)?' active active-green':''}`}
                  onClick={()=>toggleSetFilter(discFilters,setDiscFilters,f.id)}>
                  {f.label}
                </button>
              ))}

              <div className="filter-sep"/>

              {/* Price range */}
              <span className="filter-label">Price ₹</span>
              <div className="price-range-wrap">
                <div className="price-range-inputs">
                  <input type="number" placeholder="Min" value={minPrice}
                    onChange={e=>setMinPrice(e.target.value)}
                    className="price-input" min="0"/>
                  <span style={{color:'var(--text3)',fontSize:12}}>–</span>
                  <input type="number" placeholder="Max" value={maxPrice}
                    onChange={e=>setMaxPrice(e.target.value)}
                    className="price-input" min="0"/>
                  <button className="price-apply"
                    onClick={()=>setPriceApplied(!!(minPrice||maxPrice))}>
                    Apply
                  </button>
                  {priceApplied&&(
                    <button className="price-apply" style={{background:'#6B7280'}}
                      onClick={()=>{setMinPrice('');setMaxPrice('');setPriceApplied(false);}}>
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="filter-sep"/>

              {/* Sort */}
              <span className="filter-label">Sort</span>
              <select className="sort-select" value={sort} onChange={e=>setSort(e.target.value)}>
                {SORT_OPTIONS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
              </select>

              <span className="result-meta">{gridProducts.length} products</span>
            </div>

            {/* Section title */}
            <div className="section-header">
              <div className="section-title">
                {activeCat?`${activeCat.icon} ${activeCat.label}`:`🔍 "${results.query}"`}
              </div>
              <span className="section-count">{gridProducts.length} results</span>
            </div>

            {/* Grid */}
            {gridProducts.length>0?(
              <div className="product-grid">
                {gridProducts.map((p,i)=>(
                  <ProductCard key={p.id||i} product={p} delay={i*.04}
                    onWishlist={handleWish} inWishlist={inWish(p.id)}
                    onSelect={setSelectedProduct}/>
                ))}
              </div>
            ):(
              <div className="state-box">
                <div className="state-icon">📭</div>
                <div className="state-title">No products match your filters</div>
                <div className="state-msg">Try removing some filters to see more results.</div>
                <button className="state-btn" onClick={()=>{setStoreFilters(new Set());setDiscFilters(new Set());setPriceApplied(false);setMinPrice('');setMaxPrice('');}}>
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── FOOTER ──────────────────────────────────────────────────── */}
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-col">
            <h4>DealHunter</h4>
            <a href="#">About</a><a href="#">How it works</a><a href="#">Contact</a>
          </div>
          <div className="footer-col">
            <h4>Top Stores</h4>
            {['Amazon.in','Flipkart','Croma','Myntra','Nykaa','JioMart'].map(s=><a href="#" key={s}>{s}</a>)}
          </div>
          <div className="footer-col">
            <h4>Popular Searches</h4>
            {['iPhone 15','Samsung Galaxy S24','boAt earbuds','Laptop under 50000','Washing machine'].map(q=>(
              <a key={q} href="#" onClick={e=>{e.preventDefault();doSearch(q);}}>{q}</a>
            ))}
          </div>
          <div className="footer-col">
            <h4>Legal</h4>
            <a href="#">Privacy Policy</a><a href="#">Terms of Use</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>🔥 DealHunter — Real prices from 50+ Indian stores</span>
          <span>© {new Date().getFullYear()} DealHunter</span>
        </div>
      </footer>

      {selectedProduct&&(
        <ProductModal product={selectedProduct} onClose={()=>setSelectedProduct(null)}
          onWishlist={handleWish} inWishlist={inWish(selectedProduct.id)}
          onSearch={doSearch}/>
      )}
      <WishlistDrawer items={wishItems} open={wishlistOpen}
        onClose={()=>setWishlistOpen(false)}
        onRemove={p=>{toggleWish(p);toast('Removed','💔');}}/>
      <Toast/>
    </div>
  );
}
