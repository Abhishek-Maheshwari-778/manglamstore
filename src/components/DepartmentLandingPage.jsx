import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SUB_CATEGORIES } from '../data/catalogData';
import { getStreamableImageUrl } from '../utils/mediaUtils';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&auto=format&fit=crop';

const DEPT_META = {
  ["MEN'S"]:  { label: "Men's Fashion",  subtitle: 'Shirts, Jeans, Trousers & more' },
  ['LADIES']: { label: "Women's Fashion", subtitle: 'Kurtis, Sarees, Dresses & more' },
  ["KID'S"]:  { label: "Kids' Corner",   subtitle: 'Ethnic, Casual & Party Wear' },
};

export default function DepartmentLandingPage({ selectedDept, products, onSelectSubcat, onBackHome }) {
  const meta = DEPT_META[selectedDept] || { label: selectedDept, subtitle: '' };
  const subcats = SUB_CATEGORIES[selectedDept] || [];
  const totalCount = products.filter(p => p.department === selectedDept).length;

  const getSubcatImage = (cat) => {
    const key = cat === 'All Items' ? null : cat;
    const match = products.find(p => p.department === selectedDept && (key ? p.subCategory === key : true));
    return getStreamableImageUrl(match?.image || FALLBACK_IMAGE);
  };

  const getSubcatCount = (cat) => {
    if (cat === 'All Items') return products.filter(p => p.department === selectedDept).length;
    return products.filter(p => p.department === selectedDept && p.subCategory === cat).length;
  };

  return (
    <main style={{ minHeight: '100vh', backgroundColor: 'var(--bg-deep)', paddingBottom: '80px' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--bg-deep) 0%, var(--bg-main) 100%)', borderBottom: '1px solid var(--border-color)', padding: '32px 16px 28px' }}>
        <div className='container'>
          <div className='breadcrumb' style={{ marginBottom: '16px' }}>
            <button className='breadcrumb-link' onClick={onBackHome}>
              <ArrowLeft size={13} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
              Home
            </button>
            <span className='breadcrumb-sep'>/</span>
            <span className='breadcrumb-current'>{meta.label}</span>
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.5px', marginBottom: '6px' }}>{meta.label}</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            {meta.subtitle} &mdash; <strong style={{ color: 'var(--accent-gold)' }}>{totalCount} products</strong> across {subcats.filter(c => c !== 'All Items').length} categories
          </p>
        </div>
      </div>

      <div className='container' style={{ padding: '28px 16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '20px' }}>
          Browse Categories
        </h2>
        <div className='subcat-card-grid'>
          {subcats.map((cat) => {
            const img = getSubcatImage(cat);
            const count = getSubcatCount(cat);
            return (
              <div
                key={cat}
                className='subcat-card'
                onClick={() => onSelectSubcat(cat)}
                role='button'
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectSubcat(cat)}
              >
                <div className='subcat-card-img'>
                  <img
                    src={img}
                    alt={cat}
                    loading='lazy'
                    onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
                  />
                  <div className='subcat-card-badge-overlay'>
                    <span className='subcat-card-count'>{count} {count === 1 ? 'item' : 'items'}</span>
                  </div>
                </div>
                <div className='subcat-card-info'>
                  <span className='subcat-card-name'>{cat}</span>
                  <ArrowRight size={15} style={{ color: 'var(--accent-rose)', flexShrink: 0 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
