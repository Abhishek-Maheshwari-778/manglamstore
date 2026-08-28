import React, { useState, useEffect } from 'react';
import { ShieldCheck, X, Building, Smartphone, CheckCircle, Loader2 } from 'lucide-react';
import { STORE_DETAILS } from '../data/catalogData';

export default function RazorpayMock({ amount, onClose, onPaymentSuccess }) {
  const [step, setStep] = useState('method_selection'); // 'method_selection', 'processing', 'success'
  const [selectedMethod, setSelectedMethod] = useState('');

  const handleProcessPayment = (method) => {
    setSelectedMethod(method);
    setStep('processing');
    
    // Simulate payment processing time
    setTimeout(() => {
      setStep('success');
      
      // Call onSuccess after showing the success screen briefly
      setTimeout(() => {
        onPaymentSuccess(`pay_Mock${Math.floor(Math.random() * 100000000)}`);
      }, 1500);
      
    }, 3000);
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.7)',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 9999, padding: '16px'
    }}>
      <div style={{
        background: '#fff', 
        width: '100%', maxWidth: '400px', 
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
        animation: 'slideUp 0.3s ease-out'
      }}>
        
        {/* Header */}
        <div style={{
          background: '#0a2357', color: '#fff', 
          padding: '24px 20px', 
          position: 'relative'
        }}>
          <button onClick={onClose} style={{
            position: 'absolute', top: '16px', right: '16px',
            background: 'none', border: 'none', color: '#fff', cursor: 'pointer',
            opacity: 0.7
          }}>
            <X size={20} />
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ width: '40px', height: '40px', background: '#fff', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#0a2357', fontWeight: 'bold' }}>
              MS
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600' }}>{STORE_DETAILS.name}</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>razorpay.com</div>
            </div>
          </div>
          
          <div style={{ fontSize: '24px', fontWeight: '700' }}>
            ₹{amount.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Content Area */}
        <div style={{ padding: '24px 20px', background: '#f9f9f9', minHeight: '300px' }}>
          
          {step === 'method_selection' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '14px', color: '#555', marginBottom: '8px', fontWeight: '500' }}>
                Select a payment method (Demo Mode)
              </div>
              
              <button onClick={() => handleProcessPayment('UPI')} style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '16px', background: '#fff', border: '1px solid #e0e0e0',
                borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s',
                textAlign: 'left'
              }}>
                <Smartphone size={24} color="#0a2357" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>UPI / QR</div>
                  <div style={{ fontSize: '12px', color: '#777' }}>Google Pay, PhonePe, Paytm</div>
                </div>
              </button>

              <button onClick={() => handleProcessPayment('Card')} style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '16px', background: '#fff', border: '1px solid #e0e0e0',
                borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s',
                textAlign: 'left'
              }}>
                <ShieldCheck size={24} color="#0a2357" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>Card</div>
                  <div style={{ fontSize: '12px', color: '#777' }}>Visa, MasterCard, RuPay</div>
                </div>
              </button>
              
              <button onClick={() => handleProcessPayment('Netbanking')} style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '16px', background: '#fff', border: '1px solid #e0e0e0',
                borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s',
                textAlign: 'left'
              }}>
                <Building size={24} color="#0a2357" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>Netbanking</div>
                  <div style={{ fontSize: '12px', color: '#777' }}>All Indian banks supported</div>
                </div>
              </button>
            </div>
          )}

          {step === 'processing' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '250px' }}>
              <Loader2 size={40} color="#0a2357" style={{ animation: 'spin 1s linear infinite' }} />
              <div style={{ marginTop: '24px', fontSize: '16px', fontWeight: '600', color: '#333' }}>
                Processing Payment
              </div>
              <div style={{ marginTop: '8px', fontSize: '13px', color: '#777', textAlign: 'center' }}>
                Please do not close this window or press the back button.
              </div>
            </div>
          )}

          {step === 'success' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '250px' }}>
              <CheckCircle size={60} color="#4bb543" style={{ animation: 'scaleIn 0.3s ease-out' }} />
              <div style={{ marginTop: '16px', fontSize: '18px', fontWeight: '700', color: '#4bb543' }}>
                Payment Successful!
              </div>
              <div style={{ marginTop: '8px', fontSize: '13px', color: '#777' }}>
                Redirecting to order confirmation...
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div style={{ padding: '12px 20px', background: '#fff', borderTop: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '11px', color: '#888' }}>
          <ShieldCheck size={12} /> Secured by Razorpay Mock
        </div>

      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
