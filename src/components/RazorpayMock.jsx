import React, { useState, useEffect } from 'react';
import { X, CheckCircle, CreditCard, Smartphone, ShieldCheck } from 'lucide-react';

export default function RazorpayMock({ amount, onPaymentSuccess, onClose }) {
  const [status, setStatus] = useState('idle'); // idle, processing, success, failed
  const [paymentMethod, setPaymentMethod] = useState('upi');
  
  const handlePay = () => {
    setStatus('processing');
    
    // Simulate realistic payment processing
    setTimeout(() => {
      // 90% chance of success for testing
      if (Math.random() > 0.1) {
        setStatus('success');
        setTimeout(() => {
          onPaymentSuccess("pay_" + Math.random().toString(36).substring(2, 15));
        }, 1500);
      } else {
        setStatus('failed');
      }
    }, 2500);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999
    }}>
      <div style={{
        backgroundColor: '#fff',
        width: '100%',
        maxWidth: '400px',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: '#3399cc',
          color: 'white',
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>MANGLAM TRADERS</h2>
            <p style={{ margin: '4px 0 0', opacity: 0.9, fontSize: '14px' }}>Transaction ID: {Math.floor(Math.random()*1000000)}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>
        
        {/* Amount */}
        <div style={{ padding: '20px', borderBottom: '1px solid #eee', textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>Amount to pay</p>
          <h1 style={{ margin: '8px 0 0', color: '#3399cc', fontSize: '32px' }}>₹{amount}</h1>
        </div>

        {/* Content */}
        <div style={{ padding: '20px', minHeight: '250px' }}>
          {status === 'idle' && (
            <>
              <p style={{ margin: '0 0 16px', fontWeight: 'bold', color: '#333' }}>Select Payment Method</p>
              
              <div 
                onClick={() => setPaymentMethod('upi')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '16px',
                  border: `2px solid ${paymentMethod === 'upi' ? '#3399cc' : '#eee'}`,
                  borderRadius: '8px', cursor: 'pointer', marginBottom: '12px'
                }}
              >
                <Smartphone size={24} color={paymentMethod === 'upi' ? '#3399cc' : '#666'} />
                <div>
                  <div style={{ fontWeight: 'bold', color: '#333' }}>UPI / QR</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Google Pay, PhonePe, Paytm</div>
                </div>
              </div>

              <div 
                onClick={() => setPaymentMethod('card')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '16px',
                  border: `2px solid ${paymentMethod === 'card' ? '#3399cc' : '#eee'}`,
                  borderRadius: '8px', cursor: 'pointer', marginBottom: '24px'
                }}
              >
                <CreditCard size={24} color={paymentMethod === 'card' ? '#3399cc' : '#666'} />
                <div>
                  <div style={{ fontWeight: 'bold', color: '#333' }}>Card</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Visa, MasterCard, RuPay</div>
                </div>
              </div>

              <button 
                onClick={handlePay}
                style={{
                  width: '100%', padding: '16px', backgroundColor: '#3399cc',
                  color: 'white', border: 'none', borderRadius: '8px',
                  fontSize: '16px', fontWeight: 'bold', cursor: 'pointer'
                }}
              >
                Pay Now
              </button>
            </>
          )}

          {status === 'processing' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px' }}>
              <div className="spinner" style={{ 
                width: '40px', height: '40px', border: '4px solid #f3f3f3', 
                borderTop: '4px solid #3399cc', borderRadius: '50%', animation: 'spin 1s linear infinite' 
              }}></div>
              <p style={{ marginTop: '20px', color: '#666', fontWeight: 'bold' }}>Processing Payment...</p>
              <p style={{ fontSize: '12px', color: '#999' }}>Please do not close this window</p>
              <style>{`
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
              `}</style>
            </div>
          )}

          {status === 'success' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px' }}>
              <CheckCircle size={64} color="#4BB543" />
              <h3 style={{ marginTop: '16px', color: '#4BB543' }}>Payment Successful!</h3>
              <p style={{ color: '#666', fontSize: '14px' }}>Redirecting to merchant...</p>
            </div>
          )}

          {status === 'failed' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px' }}>
              <X size={64} color="#ff3333" />
              <h3 style={{ marginTop: '16px', color: '#ff3333' }}>Payment Failed</h3>
              <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px' }}>Network error or bank rejected</p>
              <button 
                onClick={() => setStatus('idle')}
                style={{
                  padding: '8px 24px', backgroundColor: 'transparent',
                  color: '#3399cc', border: '2px solid #3399cc', borderRadius: '4px',
                  cursor: 'pointer', fontWeight: 'bold'
                }}
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', backgroundColor: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#999', fontSize: '12px' }}>
          <ShieldCheck size={16} /> Secured by Mockpay
        </div>
      </div>
    </div>
  );
}
