import React, { useState } from 'react';
import { X, Heart, ShoppingBag, Zap, Truck, ShieldCheck, RefreshCw, Check } from 'lucide-react';
import { COLOR_OPTIONS } from '../data/catalogData';

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted
}) {
  const gallery = product.gallery || [product.image];
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || 'Plum Maroon');
  const [pincode, setPincode] = useState('243633');
  const [deliveryMsg, setDeliveryMsg] = useState('✅ Delivery available in Bilsi (243633) within 24 hours!');

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (pincode === '243633') {
      setDeliveryMsg('✅ Fast 1-Day Free Express Delivery for Bilsi (243633)');
    } else {
      setDeliveryMsg(`🚚 Standard Delivery to ${pincode} in 2-3 Business Days`);
    }
  };

  return (
    <div className="modal-overlay active">
      <div className="modal-box wide" style={{ position: 'relative', overflowY: 'auto' }}>
        <button
          className="icon-btn"
          style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10 }}
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '28px' }}>
          {/* Gallery View */}
          <div>
            <div style={{ borderRadius: '12px', overflow: 'hidden', background: '#000', marginBottom: '12px', height: '400px' }}>
              <img
                src={gallery[activeImgIndex] || product.image}
                alt={product.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {/* Gallery Thumbnails Strip */}
            {gallery.length > 1 && (
              <div style={{ display: 'flex', gap: '8px' }}>
                {gallery.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt=""
                    onClick={() => setActiveImgIndex(idx)}
                    style={{
                      width: '60px',
                      height: '70px',
                      borderRadius: '6px',
                      objectFit: 'cover',
                      cursor: 'pointer',
                      border: activeImgIndex === idx ? '2px solid var(--plum-bright)' : '1px solid var(--border-color)'
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product Inspector & Buy Actions */}
          <div>
            <div style={{ fontSize: '11px', fontWeight: '800', color: 'var(--accent-rose)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
              MANGLAM {product.department} • {product.wearType}
            </div>

            <h2 style={{ fontSize: '22px', fontWeight: '900', color: 'var(--text-main)', marginBottom: '8px' }}>
              {product.title}
            </h2>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '16px' }}>
              <span style={{ fontSize: '26px', fontWeight: '900', color: 'var(--plum-bright)' }}>₹{product.price}</span>
              <span style={{ fontSize: '16px', color: 'var(--text-dim)', textDecoration: 'line-through' }}>₹{product.originalPrice}</span>
              {product.discount && <span className="badge badge-purple">{product.discount}</span>}
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              {product.description}
            </p>

            {/* Color Swatch Picker */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '6px' }}>
                COLOR: <span style={{ color: 'var(--accent-rose)' }}>{selectedColor}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {product.colors.map((colorName) => {
                  const foundColor = COLOR_OPTIONS.find(c => c.name === colorName);
                  return (
                    <button
                      key={colorName}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: foundColor ? foundColor.hex : '#7a004b',
                        border: selectedColor === colorName ? '2px solid var(--text-main)' : '1px solid var(--border-color)',
                        transform: selectedColor === colorName ? 'scale(1.15)' : 'none',
                        transition: 'all 0.2s'
                      }}
                      onClick={() => setSelectedColor(colorName)}
                      title={colorName}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Options Picker */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-main)' }}>
                  SELECT SIZE: <span style={{ color: 'var(--accent-gold)' }}>{selectedSize}</span>
                </span>
                <span style={{ fontSize: '11px', color: 'var(--accent-rose)', cursor: 'pointer', fontWeight: '700' }} onClick={() => alert('MANGLAM Size Chart: Standard Fit S (38"), M (40"), L (42"), XL (44"), XXL (46")')}>
                  Size Guide 📏
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    className={`filter-chip ${selectedSize === size ? 'active' : ''}`}
                    style={{ padding: '8px 16px', fontSize: '13px' }}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Pincode Estimator */}
            <form onSubmit={handleCheckPincode} style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: '10px', marginBottom: '20px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Enter Pincode (e.g. 243633)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', color: 'var(--text-main)', fontSize: '12px' }}
                />
                <button type="submit" className="btn-secondary" style={{ fontSize: '12px', padding: '8px 14px' }}>
                  Check
                </button>
              </div>
              {deliveryMsg && <div style={{ fontSize: '12px', color: 'var(--accent-green)', marginTop: '8px', fontWeight: '700' }}>{deliveryMsg}</div>}
            </form>

            {/* Highlights List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={14} color="var(--accent-green)" /> 100% Premium Bio-Washed Cotton</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><ShieldCheck size={14} color="var(--accent-gold)" /> Instant Razorpay 100% Secure Checkout</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><RefreshCw size={14} color="var(--accent-rose)" /> Easy 7-Day In-Store Returns at Bilsi</div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  onAddToCart({ ...product, selectedSize, selectedColor });
                  onClose();
                }}
              >
                <ShoppingBag size={16} /> Add to Cart
              </button>

              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center', background: 'var(--accent-gold)' }}
                onClick={() => {
                  onAddToCart({ ...product, selectedSize, selectedColor });
                  onClose();
                  onBuyNow();
                }}
              >
                <Zap size={16} /> Buy It Now
              </button>

              <button
                className={`btn-secondary ${isWishlisted ? 'active' : ''}`}
                onClick={() => onToggleWishlist(product.id)}
              >
                <Heart size={18} fill={isWishlisted ? '#e11d48' : 'none'} color={isWishlisted ? '#e11d48' : 'var(--text-main)'} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
