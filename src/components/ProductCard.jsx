import React, { useState } from 'react';
import { Heart, ShoppingBag, Zap } from 'lucide-react';
import { COLOR_OPTIONS } from '../data/catalogData';
import { getStreamableImageUrl } from '../utils/mediaUtils';

export default function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct
}) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');

  return (
    <div className="product-card">
      {/* Thumbnail & Wishlist */}
      <div className="product-thumb" onClick={() => onSelectProduct(product)}>
        <img 
          src={getStreamableImageUrl(product.image)} 
          alt={product.title} 
          loading="lazy" 
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&auto=format&fit=crop';
          }}
        />
        
        <button
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          title="Wishlist"
        >
          <Heart size={18} fill={isWishlisted ? '#e11d48' : 'none'} color={isWishlisted ? '#e11d48' : 'var(--text-main)'} />
        </button>

        <div className="product-badge-group">
          {product.discount && (
            <span className="badge badge-purple" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Zap size={12} fill="#fbbf24" color="#fbbf24" /> {product.discount}
            </span>
          )}
          {product.season === 'festive' && <span className="badge badge-gold">🪔 FESTIVE</span>}
          {product.cardBadge && <span className="badge badge-gold" style={{ background: 'var(--plum-primary)' }}>{product.cardBadge}</span>}
        </div>
      </div>

      {/* Product Details */}
      <div className="product-info">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="product-brand">{product.department} • {product.wearType}</span>
          <span style={{ fontSize: '11px', color: 'var(--accent-gold)', fontWeight: '800' }}>★ {product.rating}</span>
        </div>

        <h3 className="product-title" onClick={() => onSelectProduct(product)} style={{ cursor: 'pointer' }}>
          {product.cardTitle || product.title}
        </h3>

        {/* Color Swatches Preview */}
        <div className="color-swatches-preview">
          {product.colors.map((colorName) => {
            const foundColor = COLOR_OPTIONS.find(c => c.name === colorName);
            return (
              <span
                key={colorName}
                className="swatch-dot"
                style={{ backgroundColor: foundColor ? foundColor.hex : '#7a004b' }}
                title={colorName}
              />
            );
          })}
        </div>

        {/* Snitch-Style Quick Add Size Selector */}
        <div style={{ margin: '8px 0 4px' }}>
          <div style={{ fontSize: '10px', fontWeight: '800', color: 'var(--text-dim)', marginBottom: '4px' }}>
            QUICK ADD SIZE:
          </div>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {product.sizes.map((size) => (
              <button
                key={size}
                className={`size-pill ${selectedSize === size ? 'active' : ''}`}
                style={{
                  background: selectedSize === size ? 'var(--plum-primary)' : 'rgba(255,255,255,0.08)',
                  borderColor: selectedSize === size ? 'var(--accent-rose)' : 'var(--border-color)',
                  color: selectedSize === size ? 'var(--text-main)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '3px 7px',
                  fontSize: '11px',
                  borderRadius: '4px'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(size);
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Price Row */}
        <div className="product-price-row">
          <span className="current-price">₹{product.price}</span>
          <span className="original-price">₹{product.originalPrice}</span>
        </div>

        {/* Add To Cart */}
        <button
          className="add-cart-btn"
          onClick={() => onAddToCart({ ...product, selectedSize })}
        >
          <ShoppingBag size={14} /> Quick Add ({selectedSize})
        </button>
      </div>
    </div>
  );
}
