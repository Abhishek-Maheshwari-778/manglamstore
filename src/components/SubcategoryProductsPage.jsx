import React from 'react';
import { ArrowLeft, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import ProductCard from './ProductCard';

export default function SubcategoryProductsPage({
  selectedDept,
  selectedSubCat,
  products,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onBackToDept,
  onBackHome,
  onOpenFilterDrawer,
  sortBy,
  onSortChange,
}) {
  const deptLabel = selectedDept === "MEN'S" ? "Men's" : selectedDept === 'LADIES' ? "Women's" : "Kids'";

  const filteredProducts = products
    .filter(p => {
      if (selectedDept && selectedDept !== 'ALL' && p.department !== selectedDept) return false;
      if (selectedSubCat && selectedSubCat !== 'All Items' && p.subCategory !== selectedSubCat) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return 0;
    });

  return (
    <main style={{ minHeight: '100vh', backgroundColor: 'var(--bg-deep)', paddingBottom: '80px' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--bg-deep) 0%, var(--bg-main) 100%)', borderBottom: '1px solid var(--border-color)', padding: '20px 16px' }}>
        <div className='container'>
          <div className='breadcrumb'>
            <button className='breadcrumb-link' onClick={onBackHome}>Home</button>
            <span className='breadcrumb-sep'>/</span>
            <button className='breadcrumb-link' onClick={onBackToDept}>{deptLabel}</button>
            <span className='breadcrumb-sep'>/</span>
            <span className='breadcrumb-current'>{selectedSubCat}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                onClick={onBackToDept}
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-main)', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                aria-label='Back'
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <h1 style={{ fontSize: '22px', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.3px' }}>
                  {deptLabel} <span style={{ color: 'var(--accent-rose)' }}>•</span> {selectedSubCat}
                </h1>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Showing <strong style={{ color: 'var(--accent-gold)' }}>{filteredProducts.length}</strong> items
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                className='btn-secondary'
                style={{ fontSize: '13px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
                onClick={onOpenFilterDrawer}
              >
                <SlidersHorizontal size={15} /> Filters
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ArrowUpDown size={13} style={{ color: 'var(--text-dim)' }} />
                <select
                  style={{ background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value)}
                >
                  <option value='featured'>Featured</option>
                  <option value='price-low'>Price: Low to High</option>
                  <option value='price-high'>Price: High to Low</option>
                  <option value='rating'>Highest Rated</option>
                  <option value='newest'>New Arrivals</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='container' style={{ padding: '24px 16px' }}>
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '52px', marginBottom: '16px' }}>🛍️</p>
            <p style={{ fontSize: '20px', fontWeight: '800', marginBottom: '8px', color: 'var(--text-main)' }}>No products found</p>
            <p style={{ fontSize: '14px', marginBottom: '24px' }}>Try a different category or check back soon.</p>
            <button className='btn-primary' onClick={onBackToDept}>Browse Other Categories</button>
          </div>
        ) : (
          <div className='product-grid'>
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
