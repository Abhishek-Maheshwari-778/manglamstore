import React from 'react';
import { ArrowLeft, HeartOff, ShoppingBag } from 'lucide-react';

export default function WishlistPage({ wishlist, allProducts, onRemoveFromWishlist, onMoveToCart, onBack, onSelectProduct }) {
  const wishlistedProducts = allProducts.filter(p => wishlist.includes(p.id));

  return (
    <div className="container" style={{ padding: '32px 16px', maxWidth: '1200px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', gap: '16px' }}>
        <button className="icon-btn" onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)' }}>My Wishlist</h1>
        <span className="badge badge-rose" style={{ marginLeft: 'auto' }}>{wishlistedProducts.length} Saved</span>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <HeartOff size={48} color="var(--text-dim)" style={{ margin: '0 auto', marginBottom: '20px' }} />
          <h2 style={{ fontSize: '20px', color: 'var(--text-main)', marginTop: '20px' }}>Your wishlist is empty</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>Save your favorite items here to buy them later.</p>
          <button className="btn-primary" onClick={onBack}>Discover New Drops</button>
        </div>
      ) : (
        <div className="product-grid">
          {wishlistedProducts.map(product => (
            <div key={product.id} className="product-card" style={{ position: 'relative' }}>
              <div className="product-thumb" onClick={() => onSelectProduct(product)} style={{ cursor: 'pointer' }}>
                <img src={product.image} alt={product.title} />
                <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 5 }}>
                  <button className="icon-btn active" onClick={(e) => { e.stopPropagation(); onRemoveFromWishlist(product.id); }}>
                    <HeartOff size={16} color="var(--text-main)" />
                  </button>
                </div>
              </div>
              <div className="product-info">
                <div className="product-brand">{product.department} • {product.wearType}</div>
                <div className="product-title" onClick={() => onSelectProduct(product)} style={{ cursor: 'pointer' }}>{product.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <span className="current-price">₹{product.price}</span>
                  <span className="original-price">₹{product.originalPrice}</span>
                </div>
                <button 
                  className="btn-primary" 
                  style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                  onClick={() => onMoveToCart(product)}
                >
                  <ShoppingBag size={14} /> Move to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
