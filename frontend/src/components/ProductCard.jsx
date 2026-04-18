import { useState } from 'react';
import { fmt, stars } from '../utils/helpers.js';

const FB = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Crect width='150' height='150' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='55%25' dominant-baseline='middle' text-anchor='middle' font-size='56'%3E📦%3C/text%3E%3C/svg%3E";

export default function ProductCard({ product, onWishlist, inWishlist, delay=0, onSelect }) {
  const [img, setImg] = useState(product.image || FB);
  const { store, title, currentPrice, originalPrice, discount, hasRealMRP, savings, rating, reviews, delivery, link } = product;

  const storeColor = store?.color || '#555';
  const storeName  = store?.name  || 'Store';
  const storeLogo  = store?.logo  || '🏪';
  const isAmazon   = store?.domain === 'amazon.in';
  const isFlipkart = store?.domain === 'flipkart.com';

  const btnBg    = isAmazon ? '#FF9900' : isFlipkart ? '#2874F0' : storeColor;
  const btnColor = isAmazon ? '#000' : '#fff';
  const btnTxt   = isAmazon ? '🛒 Buy on Amazon'
                 : isFlipkart ? '🔵 Buy on Flipkart'
                 : `${storeLogo} Buy on ${storeName}`;

  // Discount badge color
  const badgeBg = discount >= 40 ? '#DC2626' : discount >= 25 ? '#EA580C' : '#16A34A';

  return (
    <div className="pcard fade-in" style={{animationDelay:`${delay}s`}} onClick={()=>onSelect&&onSelect(product)}>

      <div className="pcard-img-wrap">
        <img className="pcard-img" src={img} alt={title} onError={()=>setImg(FB)} loading="lazy"/>

        {/* Only show discount badge if we have real MRP data */}
        {discount > 0 && hasRealMRP && (
          <div className="disc-badge" style={{background:badgeBg}}>-{discount}%</div>
        )}

        <button className={`wish-btn${inWishlist?' active':''}`}
          onClick={e=>{e.stopPropagation();onWishlist(product);}}
          title={inWishlist?'Remove':'Save'}>
          {inWishlist?'❤️':'🤍'}
        </button>

        <span className="store-tag" style={{background:storeColor}}>
          {storeLogo} {storeName}
        </span>
      </div>

      <div className="pcard-body">
        <div className="pcard-name">{title}</div>

        {rating && (
          <div className="pcard-rating">
            <span className="stars">{stars(rating)}</span>
            <span style={{fontWeight:700}}>{rating}</span>
            {reviews && <span className="rating-count">({reviews.toLocaleString('en-IN')})</span>}
          </div>
        )}

        <div className="pcard-price">
          <span className="price-current">{fmt(currentPrice)}</span>
          <div className="price-meta">
            {hasRealMRP && originalPrice && originalPrice > currentPrice && (
              <span className="price-original">{fmt(originalPrice)}</span>
            )}
            {discount > 0 && hasRealMRP && (
              <span className="price-off">{discount}% off</span>
            )}
          </div>
        </div>

        {savings > 0 && hasRealMRP && (
          <div className="pcard-saving">You save {fmt(savings)}</div>
        )}

        <div className={`pcard-delivery${(!delivery||delivery.toLowerCase().includes('free'))?' free':''}`}>
          {(!delivery||delivery.toLowerCase().includes('free'))?'✅ Free delivery':`🚚 ${delivery}`}
        </div>
      </div>

      <div className="pcard-footer" onClick={e=>e.stopPropagation()}>
        <a href={link} target="_blank" rel="noopener noreferrer"
          className="buy-btn"
          style={{background:btnBg, color:btnColor}}>
          {btnTxt}
        </a>
      </div>
    </div>
  );
}
