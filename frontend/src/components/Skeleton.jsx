export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skel-card" key={i}>
          <div className="skel-img skeleton" />
          <div className="skel-body">
            <div className="skel-line w80 skeleton" />
            <div className="skel-line w60 skeleton" />
            <div className="skel-line w40 skeleton" style={{ marginTop: 6, height: 16 }} />
            <div className="skel-line w60 skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonCompare() {
  return (
    <div className="compare-panel">
      {[0, 1].map(i => (
        <div className="compare-card" key={i}>
          <div style={{ height: 46, background: i === 0 ? '#232F3E' : '#2874F0' }} />
          <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[0,1,2].map(j => (
              <div key={j} style={{ display: 'flex', gap: 10, padding: 10, border: '1px solid #eee', borderRadius: 4 }}>
                <div className="skeleton" style={{ width: 60, height: 60, borderRadius: 4, flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="skel-line w80 skeleton" />
                  <div className="skel-line w60 skeleton" />
                  <div className="skel-line w40 skeleton" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
