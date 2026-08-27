import React, { useState } from 'react';
import { ArrowLeft, Trash2, Plus, Minus, Tag, Zap, ShieldCheck } from 'lucide-react';

export default function CartPage({ cart, onUpdateQty, onRemove, onProceedToCheckout, onBack }) {
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const total = subtotal - discountAmount;
  const freeShippingThreshold = 1999;
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const remaining = freeShippingThreshold - subtotal;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode) return;
    
    setCouponMsg('Verifying...');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, orderValue: subtotal })
      });
      const data = await res.json();
      
      if (res.ok) {
        setDiscountAmount(data.discount);
        setCouponMsg(`✅ ${data.message} (-₹${data.discount})`);
      } else {
        setDiscountAmount(0);
        setCouponMsg(`❌ ${data.message}`);
      }
    } catch (error) {
      setDiscountAmount(0);
      setCouponMsg('❌ Failed to verify coupon.');
    }
  };

  return (
    <div className="container" style={{ padding: '32px 16px', maxWidth: '1000px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', gap: '16px' }}>
        <button className="icon-btn" onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)' }}>Your Cart</h1>
        <span className="badge badge-purple" style={{ marginLeft: 'auto' }}>{cart.length} Items</span>
      </div>

      {cart.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
          <ShoppingBagPlaceholder />
          <h2 style={{ fontSize: '20px', color: 'var(--text-main)', marginTop: '20px' }}>Your cart is empty</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>Looks like you haven't added anything to your cart yet.</p>
          <button className="btn-primary" onClick={onBack}>Continue Shopping</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
          
          {/* Left: Cart Items */}
          <div>
            {/* Free Shipping Meter */}
            <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', marginBottom: '10px' }}>
                <span style={{ color: 'var(--text-main)' }}>
                  {remaining > 0 ? `Add ₹${remaining} for FREE Express Delivery` : '🎉 You unlocked FREE Delivery!'}
                </span>
                <span style={{ color: 'var(--text-dim)' }}>₹{freeShippingThreshold}</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-main)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: progress === 100 ? 'var(--accent-green)' : 'var(--plum-primary)', transition: 'width 0.3s' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {cart.map((item) => (
                <div key={`${item.id}-${item.selectedSize}`} style={{ display: 'flex', gap: '16px', padding: '16px', background: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  <img src={item.image} alt={item.title} style={{ width: '80px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-main)' }}>{item.title}</h4>
                        <button className="icon-btn" style={{ padding: 0 }} onClick={() => onRemove(item.id)}>
                          <Trash2 size={16} color="var(--accent-rose)" />
                        </button>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px' }}>Size: {item.selectedSize}</div>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-main)', padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                        <button className="icon-btn" style={{ padding: '2px' }} onClick={() => onUpdateQty(item.id, -1)} disabled={item.qty <= 1}><Minus size={14}/></button>
                        <span style={{ fontSize: '14px', fontWeight: '700' }}>{item.qty}</span>
                        <button className="icon-btn" style={{ padding: '2px' }} onClick={() => onUpdateQty(item.id, 1)}><Plus size={14}/></button>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '900', color: 'var(--plum-bright)' }}>₹{item.price * item.qty}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div>
            <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', position: 'sticky', top: '100px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>Order Summary</h3>
              
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                <input
                  type="text"
                  placeholder="Promo Code (Try BILSI10)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }}
                />
                <button type="submit" className="btn-secondary" style={{ padding: '10px 16px' }}>Apply</button>
              </form>
              {couponMsg && (
                <div style={{ fontSize: '12px', fontWeight: '700', marginBottom: '20px', color: couponMsg.includes('✅') ? 'var(--accent-green)' : 'var(--accent-rose)' }}>
                  {couponMsg}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-green)', fontWeight: '700' }}>
                    <span>Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Shipping</span>
                  {remaining > 0 ? <span>₹99</span> : <span style={{ color: 'var(--accent-green)', fontWeight: '700' }}>FREE</span>}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: '900', color: 'var(--text-main)', marginBottom: '24px' }}>
                <span>Total</span>
                <span style={{ color: 'var(--plum-bright)' }}>₹{remaining > 0 ? total + 99 : total}</span>
              </div>

              <button className="btn-primary" style={{ width: '100%', padding: '16px', fontSize: '16px', justifyContent: 'center', background: 'var(--accent-gold)' }} onClick={() => onProceedToCheckout(discountAmount)}>
                <Zap size={18} /> Proceed to Checkout
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '16px', fontSize: '12px', color: 'var(--text-dim)' }}>
                <ShieldCheck size={16} color="var(--accent-green)" />
                Secure Payments Powered by Razorpay
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

function ShoppingBagPlaceholder() {
  return (
    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto' }}>
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  );
}
