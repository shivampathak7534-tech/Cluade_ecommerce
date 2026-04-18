import { fmt } from '../utils/helpers';

const FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Crect width='60' height='60' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='28'%3E📦%3C/text%3E%3C/svg%3E";

export default function WishlistDrawer({ items, open, onClose, onRemove }) {
  return (
    <>
      <div className={`drawer-overlay${open ? ' open' : ''}`} onClick={onClose} />
      <div className={`drawer${open ? ' open' : ''}`}>
        <div className="drawer-header">
          <div className="drawer-title">❤️ Wishlist ({items.length})</div>
          <button className="drawer-close" onClick={onClose}>✕</button>
        </div>
        <div className="drawer-body">
          {!items.length ? (
            <div className="state-box" style={{ padding: '40px 20px' }}>
              <div className="state-icon">🤍</div>
              <div className="state-title">Wishlist is empty</div>
              <div className="state-msg">Tap the ❤️ on any product to save it here</div>
            </div>
          ) : (
            items.map((p, i) => (
              <div className="wl-item" key={p.id || i}>
                <img
                  src={p.image || FALLBACK}
                  alt={p.title}
                  onError={e => e.target.src = FALLBACK}
                />
                <div className="wl-item-info">
                  <div className="wl-item-name">{p.title}</div>
                  <div className="wl-item-price">{fmt(p.currentPrice)}</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
                    {p.store?.logo} {p.store?.name}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                  <button className="wl-item-remove" onClick={() => onRemove(p)}>✕</button>
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 11, color: '#2874F0', fontWeight: 700, textDecoration: 'none' }}
                  >
                    View →
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
