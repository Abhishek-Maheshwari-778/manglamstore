import React, { useState } from 'react';
import { ArrowLeft, Lock, ShieldCheck, CreditCard, Banknote, MapPin } from 'lucide-react';
import { STORE_DETAILS } from '../data/catalogData';
import RazorpayMock from './RazorpayMock';

export default function CheckoutPage({ cart, discountAmount = 0, storeConfig, currentUser, setCurrentUser, onPaymentSuccess, onBack }) {
  const [address, setAddress] = useState(currentUser?.address || '');
  const [pincode, setPincode] = useState(currentUser?.pincode || '');
  const [paymentMethod, setPaymentMethod] = useState('upi');

  const subtotal = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const total = subtotal - discountAmount;
  const shipping = total >= 1999 ? 0 : (storeConfig?.shippingFee || 99);
  const finalTotal = total + shipping;

  const [showRazorpay, setShowRazorpay] = useState(false);

  const handlePay = (e) => {
    e.preventDefault();
    if (!address.trim() || !pincode.trim()) {
      alert('Please fill in your Delivery Address and Pincode before proceeding to payment.');
      return;
    }
    
    if (paymentMethod === 'cod') {
      onPaymentSuccess('cod', `${address} (Pincode: ${pincode})`, finalTotal);
    } else {
      setShowRazorpay(true);
    }
  };

  const handleSaveAddress = () => {
    if (!address.trim() || !pincode.trim()) {
      alert('Please enter a valid address and pincode to save.');
      return;
    }
    if (currentUser && setCurrentUser) {
      setCurrentUser({ ...currentUser, address, pincode });
      alert('Address saved successfully!');
    } else {
      alert('Please login to save your address for future use.');
    }
  };

  return (
    <div className="container" style={{ padding: '32px 16px', maxWidth: '1000px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px', gap: '16px' }}>
        <button className="icon-btn" onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ fontSize: '28px', fontWeight: '900', color: 'var(--text-main)' }}>Secure Checkout</h1>
        <Lock size={20} color="var(--accent-green)" style={{ marginLeft: 'auto' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
        
        {/* Left: Delivery & Payment Details */}
        <div>
          {/* Delivery Address */}
          <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MapPin size={18} color="var(--plum-primary)" /> Delivery Address</span>
              {currentUser?.address && <span className="badge badge-green" style={{ fontSize: '11px' }}>Saved Address Loaded</span>}
            </h3>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Full Address (House, Street, City)</label>
              <textarea
                className="form-control"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Near SBI Bank, Main Market, Bilsi, Budaun, UP"
                rows="3"
                style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)', resize: 'vertical' }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Pincode</label>
              <input
                type="text"
                className="form-control"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="e.g. 243633"
                style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-main)' }}
              />
            </div>

            <button type="button" className="btn-secondary" onClick={handleSaveAddress} style={{ width: '100%', justifyContent: 'center' }}>
              Save Address
            </button>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px', textAlign: 'center' }}>
              Next day delivery guaranteed for {STORE_DETAILS.name} local orders in Bilsi.
            </p>
          </div>

          {/* Payment Method */}
          <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={18} color="var(--plum-primary)" /> Payment Method
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '10px', cursor: 'pointer', background: paymentMethod === 'upi' ? 'var(--bg-main)' : 'transparent' }}>
                <input type="radio" name="payment" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} style={{ accentColor: 'var(--plum-bright)' }} />
                <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-main)' }}>UPI (Google Pay, PhonePe, Paytm)</span>
                <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" style={{ height: '20px', marginLeft: 'auto' }} />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '10px', cursor: 'pointer', background: paymentMethod === 'card' ? 'var(--bg-main)' : 'transparent' }}>
                <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} style={{ accentColor: 'var(--plum-bright)' }} />
                <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-main)' }}>Credit / Debit Card</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', border: '1px solid var(--border-color)', borderRadius: '10px', cursor: 'pointer', background: paymentMethod === 'cod' ? 'var(--bg-main)' : 'transparent' }}>
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} style={{ accentColor: 'var(--plum-bright)' }} />
                <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Banknote size={16} color="var(--accent-green)" /> Cash on Delivery (COD)
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary & Pay Button */}
        <div>
          <div style={{ background: 'var(--bg-card)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', position: 'sticky', top: '100px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '20px' }}>Order Items ({cart.length})</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px', maxHeight: '300px', overflowY: 'auto' }}>
              {cart.map(item => (
                <div key={`${item.id}-${item.selectedSize}`} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img src={item.image} alt={item.title} style={{ width: '50px', height: '60px', objectFit: 'cover', borderRadius: '6px' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-main)' }}>{item.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Qty: {item.qty} | Size: {item.selectedSize}</div>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--plum-bright)' }}>₹{item.price * item.qty}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: 'var(--text-main)', borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-green)', fontWeight: '700' }}>
                  <span>Discount Applied</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Shipping</span>
                {shipping === 0 ? <span style={{ color: 'var(--accent-green)', fontWeight: '700' }}>FREE</span> : <span>₹{shipping}</span>}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '22px', fontWeight: '900', color: 'var(--text-main)', marginBottom: '24px' }}>
              <span>Total to Pay</span>
              <span style={{ color: 'var(--plum-bright)' }}>₹{finalTotal}</span>
            </div>

            <button className="btn-primary" style={{ width: '100%', padding: '16px', fontSize: '16px', justifyContent: 'center' }} onClick={handlePay}>
              Pay ₹{finalTotal} Securely
            </button>
            <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '12px', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <ShieldCheck size={14} color="var(--accent-green)" /> 100% Encrypted Payment via Razorpay
            </div>
          </div>
        </div>

      </div>
      
      {showRazorpay && (
        <RazorpayMock 
          amount={finalTotal}
          onClose={() => setShowRazorpay(false)}
          onPaymentSuccess={(transactionId) => {
            setShowRazorpay(false);
            onPaymentSuccess(paymentMethod, `${address} (Pincode: ${pincode})`, finalTotal, transactionId);
          }}
        />
      )}
    </div>
  );
}
