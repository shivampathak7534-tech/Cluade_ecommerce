import { fmt } from '../utils/helpers.js';
const FB="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Crect width='60' height='60' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' font-size='28'%3E📦%3C/text%3E%3C/svg%3E";

function Col({ items, label, headerBg, accentBg, accentColor, bestPrice, onSelect }) {
  return (
    <div className="compare-card">
      <div className="compare-card-header" style={{background:headerBg}}>
        {label === 'Amazon.in' ? '🛒' : '🔵'} {label}
        <span className="store-badge">{items.length} results</span>
      </div>
      {!items.length ? (
        <div style={{padding:'20px',textAlign:'center',color:'var(--text3)',fontSize:13}}>
          No results found on {label}.<br/>
          <span style={{fontSize:11}}>Try searching with different keywords.</span>
        </div>
      ) : (
        <div className="compare-items">
          {items.slice(0,5).map((p,i)=>{
            const isBest = p.currentPrice===bestPrice && bestPrice!=null;
            return (
              <div key={p.id||i} className={`compare-item${isBest?' best':''}`}
                onClick={()=>onSelect&&onSelect(p)}>
                <img src={p.image||FB} alt={p.title} onError={e=>e.target.src=FB}/>
                <div className="compare-item-info">
                  {isBest && <div className="best-tag">✅ LOWEST PRICE</div>}
                  {p.discount>0 && p.hasRealMRP && (
                    <span style={{
                      display:'inline-block',
                      background:p.discount>=30?'#DC2626':'#EA580C',
                      color:'#fff',fontSize:10,fontWeight:800,
                      padding:'2px 6px',borderRadius:3,marginBottom:3,
                    }}>-{p.discount}%</span>
                  )}
                  <div className="compare-item-name">{p.title}</div>
                  <div className="compare-item-price">{fmt(p.currentPrice)}</div>
                  <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:2}}>
                    {p.hasRealMRP && p.originalPrice && p.originalPrice>p.currentPrice && (
                      <span className="compare-item-original">{fmt(p.originalPrice)}</span>
                    )}
                    {p.discount>0 && p.hasRealMRP && (
                      <span className="compare-item-off">{p.discount}% off</span>
                    )}
                  </div>
                </div>
                <a href={p.link} target="_blank" rel="noopener noreferrer"
                  onClick={e=>e.stopPropagation()}
                  style={{
                    marginLeft:'auto',flexShrink:0,alignSelf:'center',
                    padding:'6px 10px',borderRadius:4,textDecoration:'none',
                    background:accentBg,color:accentColor,
                    fontSize:11,fontWeight:700,whiteSpace:'nowrap',
                  }}>
                  Buy →
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ComparePanel({ amazon, flipkart, bestPrice, onSelect }) {
  if (!amazon?.length && !flipkart?.length) return null;
  return (
    <div>
      <div className="section-header">
        <div className="section-title">⚖️ Amazon vs Flipkart</div>
        <span className="section-count">Price comparison</span>
      </div>
      <div className="compare-panel">
        <Col items={amazon||[]} label="Amazon.in"  headerBg="#232F3E" accentBg="#FF9900" accentColor="#000" bestPrice={bestPrice} onSelect={onSelect}/>
        <Col items={flipkart||[]} label="Flipkart"  headerBg="#2874F0" accentBg="#2874F0" accentColor="#fff" bestPrice={bestPrice} onSelect={onSelect}/>
      </div>
    </div>
  );
}
