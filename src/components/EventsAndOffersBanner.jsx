import React from 'react';
import { Tag, Sparkles } from 'lucide-react';

export default function EventsAndOffersBanner({ offers }) {
  if (!offers || offers.length === 0) return null;

  return (
    <div style={{ margin: '20px 0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        {offers.map((offer) => (
          <div
            key={offer.id}
            style={{
              background: offer.bgGradient,
              borderRadius: 'var(--radius-lg)',
              padding: '20px 24px',
              border: '1px solid var(--border-active)',
              boxShadow: 'var(--shadow-lg)',
              color: '#fff',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span className="badge badge-gold" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Sparkles size={12} /> {offer.badge}
              </span>
              <Tag size={20} color="var(--accent-rose)" />
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: '900', letterSpacing: '0.5px' }}>{offer.title}</h3>
            <div style={{ fontSize: '15px', fontWeight: '800', color: 'var(--accent-gold)', margin: '4px 0' }}>
              {offer.discountText}
            </div>
            <p style={{ fontSize: '12px', color: '#e6d2e0' }}>{offer.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
