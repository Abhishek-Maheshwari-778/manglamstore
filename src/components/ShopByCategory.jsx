import React from 'react';

export default function ShopByCategory({ categories, onSelectCategory }) {
  if (!categories || categories.length === 0) return null;

  return (
    <section style={{ margin: '32px 0 24px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '400', color: 'var(--text-main)', fontFamily: 'serif' }}>
          Shop By Category
        </h2>
      </div>

      <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '16px', scrollbarWidth: 'none' }}>
        {categories.map((cat, idx) => (
          <div
            key={idx}
            onClick={() => onSelectCategory(cat)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              minWidth: '150px'
            }}
          >
            <div
              style={{
                width: '150px',
                height: '200px',
                borderRadius: '8px',
                overflow: 'hidden',
                marginBottom: '12px'
              }}
            >
              <img
                src={cat.image}
                alt={cat.title}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&auto=format&fit=crop';
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 0.3s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              />
            </div>
            <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-main)' }}>
              {cat.title} &rarr;
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
