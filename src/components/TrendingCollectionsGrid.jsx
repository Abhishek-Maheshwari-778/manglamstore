import React from 'react';

export default function TrendingCollectionsGrid({ collections, onSelectDept }) {
  if (!collections || collections.length === 0) return null;

  return (
    <section style={{ margin: '32px 0 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-main)' }}>
          Trending Collections
        </h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        {collections.map((col) => (
          <div
            key={col.id}
            onClick={() => onSelectDept(col.dept)}
            style={{
              position: 'relative',
              borderRadius: '16px',
              overflow: 'hidden',
              height: '320px',
              cursor: 'pointer',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-sm)'
            }}
            className="trending-card"
          >
            <img
              src={col.image}
              alt={col.title}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&auto=format&fit=crop';
              }}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.4s ease'
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(20, 0, 12, 0.9) 0%, rgba(20, 0, 12, 0.2) 60%, transparent 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '24px',
                color: '#fff'
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent-gold)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px' }}>
                {col.subtitle}
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '900', marginBottom: '12px' }}>
                {col.title}
              </h3>
              <button
                className="btn-primary"
                style={{ fontSize: '12px', padding: '8px 16px', width: 'fit-content' }}
              >
                Shop Collection →
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
