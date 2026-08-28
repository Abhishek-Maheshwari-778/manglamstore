import React, { useState, useEffect } from 'react';
import { X, User, Lock, Phone, Mail } from 'lucide-react';
import { auth } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  updateProfile
} from 'firebase/auth';

export default function AuthModal({ onClose, onToast, onLogin }) {
  const [view, setView] = useState('login'); // login, register, forgot, phone
  const [formData, setFormData] = useState({ phone: '', name: '', email: '', address: '', password: '' });
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Initialize recaptcha when switching to phone view
    if (view === 'phone' && !window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'normal',
        'callback': (response) => {
          // reCAPTCHA solved
        },
        'expired-callback': () => {
          // Response expired. Ask user to solve reCAPTCHA again.
        }
      });
    }
  }, [view]);

  // Save additional user info to local storage as we don't have Firestore configured yet
  const saveUserDataLocally = (uid, data) => {
    const existing = JSON.parse(localStorage.getItem('manglam_users_data') || '{}');
    existing[uid] = { ...existing[uid], ...data };
    localStorage.setItem('manglam_users_data', JSON.stringify(existing));
  };

  const getUserDataLocally = (uid) => {
    const existing = JSON.parse(localStorage.getItem('manglam_users_data') || '{}');
    return existing[uid] || {};
  };

  const handleAction = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (view === 'login') {
        if (!formData.email || !formData.password) {
          onToast('Please enter both email and password');
          setLoading(false);
          return;
        }
        
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;
        
        if (!user.emailVerified) {
          onToast('Please verify your email before logging in. Check your inbox.');
          // We can optionally sign them out here or let App.jsx handle it
        } else {
          onToast(`Welcome back, ${user.displayName || user.email}!`);
          onClose();
        }

      } else if (view === 'register') {
        if (!formData.email || !formData.password || !formData.name || !formData.phone) {
          onToast('Please fill all required fields');
          setLoading(false);
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;
        
        await updateProfile(user, { displayName: formData.name });
        
        saveUserDataLocally(user.uid, {
          phone: formData.phone,
          address: formData.address,
          role: 'customer' // default role
        });

        await sendEmailVerification(user);
        onToast('Account created! A verification email has been sent. Please check your inbox.');
        setView('login');

      } else if (view === 'forgot') {
        if (!formData.email) {
          onToast('Please enter your email address');
          setLoading(false);
          return;
        }
        await sendPasswordResetEmail(auth, formData.email);
        onToast(`Password reset link sent to ${formData.email}`);
        setView('login');
      }
    } catch (error) {
      console.error(error);
      if (error.code === 'auth/invalid-credential') {
         onToast('Invalid email or password.');
      } else if (error.code === 'auth/email-already-in-use') {
         onToast('Email already in use. Please login.');
      } else if (error.code === 'auth/operation-not-allowed') {
         onToast('Error: Email/Password login is DISABLED in your Firebase Console. Please go to Firebase -> Authentication -> Sign-in method and enable "Email/Password".');
      } else {
         onToast(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      onToast(`✅ Signed in with Google! Welcome ${result.user.displayName}`);
      onClose();
    } catch (error) {
      console.error(error);
      onToast(error.message);
    }
  };

  const handleSendOTP = async () => {
    if (!formData.phone) {
      onToast('Please enter your phone number with country code (e.g. +919876543210)');
      return;
    }
    setLoading(true);
    try {
      const appVerifier = window.recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, formData.phone, appVerifier);
      setConfirmationResult(result);
      onToast('OTP sent via SMS');
    } catch (error) {
      console.error(error);
      onToast(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      onToast('Please enter the OTP');
      return;
    }
    setLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      onToast('✅ Phone number verified! Signed in successfully.');
      onClose();
    } catch (error) {
      console.error(error);
      onToast('Invalid OTP or verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-card)',
    border: '1px solid var(--border-color)',
    color: 'var(--text-main)',
    fontSize: '13px'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '700',
    color: 'var(--text-muted)',
    marginBottom: '4px'
  };

  return (
    <div className="modal-overlay active" style={{ zIndex: 10000 }}>
      <div className="modal-box" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div className="modal-title" style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)' }}>
            {view === 'login' ? 'Sign In to MANGLAM' : view === 'register' ? 'Create Account' : view === 'forgot' ? 'Reset Password' : 'Login with Phone'}
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body">
          {(view === 'login' || view === 'register') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              <button
                className="btn-secondary"
                type="button"
                style={{ width: '100%', justifyContent: 'center', gap: '10px', background: 'rgba(122,0,75,0.05)' }}
                onClick={handleGoogleSignIn}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"/>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12s.7 2.3 1.9 4.7l3.7-2.9z"/>
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"/>
                </svg>
                Continue with Google
              </button>
              
              <button
                className="btn-secondary"
                type="button"
                style={{ width: '100%', justifyContent: 'center', gap: '10px', background: 'rgba(122,0,75,0.05)' }}
                onClick={() => setView('phone')}
              >
                <Phone size={18} color="var(--plum-primary)" />
                Continue with Phone
              </button>
            </div>
          )}

          {(view === 'login' || view === 'register') && (
            <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-dim)', marginBottom: '16px' }}>
              OR USE EMAIL & PASSWORD
            </div>
          )}

          {view !== 'phone' && (
            <form onSubmit={handleAction}>
              {(view === 'login' || view === 'register' || view === 'forgot') && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-dim)' }} />
                    <input
                      type="email"
                      style={{ ...inputStyle, paddingLeft: '32px' }}
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
              )}

              {view === 'register' && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-dim)' }} />
                    <input
                      type="text"
                      style={{ ...inputStyle, paddingLeft: '32px' }}
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
              )}

              {view === 'register' && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Phone Number (Optional for profile)</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-dim)' }} />
                    <input
                      type="tel"
                      style={{ ...inputStyle, paddingLeft: '32px' }}
                      placeholder="+91 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>
              )}

              {view === 'register' && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Delivery Address (Optional)</label>
                  <div style={{ position: 'relative' }}>
                    <textarea
                      style={{ ...inputStyle, paddingLeft: '14px', resize: 'vertical', minHeight: '60px' }}
                      placeholder="Full Address (House, Street, City, Pincode)"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {(view === 'login' || view === 'register') && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-dim)' }} />
                    <input
                      type="password"
                      style={{ ...inputStyle, paddingLeft: '32px' }}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                  {view === 'login' && (
                    <div style={{ textAlign: 'right', marginTop: '6px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--accent-rose)', cursor: 'pointer' }} onClick={() => setView('forgot')}>
                        Forgot Password?
                      </span>
                    </div>
                  )}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Processing...' : view === 'login' ? 'Sign In' : view === 'register' ? 'Create Account' : 'Send Reset Link'}
              </button>
            </form>
          )}

          {view === 'phone' && (
            <div>
              {!confirmationResult ? (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={labelStyle}>Phone Number</label>
                    <div style={{ position: 'relative' }}>
                      <Phone size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-dim)' }} />
                      <input
                        type="tel"
                        style={{ ...inputStyle, paddingLeft: '32px' }}
                        placeholder="+919876543210 (Include +91)"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div id="recaptcha-container" style={{ marginBottom: '14px', display: 'flex', justifyContent: 'center' }}></div>
                  <button 
                    className="btn-primary" 
                    onClick={handleSendOTP} 
                    disabled={loading}
                    style={{ width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
                  >
                    {loading ? 'Sending...' : 'Send OTP'}
                  </button>
                </>
              ) : (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={labelStyle}>Enter OTP Sent to {formData.phone}</label>
                    <input
                      type="text"
                      style={inputStyle}
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                    />
                  </div>
                  <button 
                    className="btn-primary" 
                    onClick={handleVerifyOTP} 
                    disabled={loading}
                    style={{ width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
                  >
                    {loading ? 'Verifying...' : 'Verify OTP & Login'}
                  </button>
                </>
              )}
            </div>
          )}

          <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '20px' }}>
            {view === 'login' ? (
              <span>New to Manglam? <span style={{ color: 'var(--plum-bright)', fontWeight: '700', cursor: 'pointer' }} onClick={() => setView('register')}>Sign Up</span></span>
            ) : view === 'register' ? (
              <span>Already have an account? <span style={{ color: 'var(--plum-bright)', fontWeight: '700', cursor: 'pointer' }} onClick={() => setView('login')}>Sign In</span></span>
            ) : (
              <span style={{ color: 'var(--plum-bright)', fontWeight: '700', cursor: 'pointer' }} onClick={() => setView('login')}>Back to Login</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
