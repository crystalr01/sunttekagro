import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Eye, EyeOff, ShieldCheck, User, ArrowLeft, CheckCircle, KeyRound, X, Check } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '', name: '', phone: '' });
  const [authLoading, setAuthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot Password Modal State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetForm, setResetForm] = useState({ email: '', otp: '', newPassword: '', confirmNewPassword: '' });
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState('');
  const [resetError, setResetError] = useState('');
  
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { login, register, user } = useAuth();

  useEffect(() => {
    // If user is already logged in, redirect them
    if (user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else navigate('/');
    }
  }, [user, navigate]);

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    if (!resetForm.email) {
      setResetError('Please enter your email address');
      return;
    }
    setResetLoading(true);
    setResetError('');
    setResetMsg('');

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetForm.email })
      });
      const data = await res.json();
      setResetLoading(false);

      if (res.ok && data.success) {
        setResetMsg(data.message);
        setResetForm(prev => ({ ...prev, otp: '' }));
        setResetStep(2);
        showToast('🔑 Verification code sent to your email address.', 'cart');
      } else {
        setResetError(data.message || 'Failed to send verification code');
        showToast(data.message || 'Failed to send verification code', 'error');
      }
    } catch (err) {
      setResetLoading(false);
      setResetError('Network error. Please try again.');
      showToast('Network error', 'error');
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (resetForm.newPassword !== resetForm.confirmNewPassword) {
      setResetError('New passwords do not match');
      showToast('Passwords do not match', 'error');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    if (!passwordRegex.test(resetForm.newPassword)) {
      setResetError('Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special character.');
      showToast('Password strength validation failed', 'error');
      return;
    }

    setResetLoading(true);
    setResetError('');

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetForm.email,
          otp: resetForm.otp,
          newPassword: resetForm.newPassword
        })
      });
      const data = await res.json();
      setResetLoading(false);

      if (res.ok && data.success) {
        showToast('🎉 Password reset successfully! Please log in.', 'cart');
        setForm(prev => ({ ...prev, email: resetForm.email }));
        setForgotModalOpen(false);
        setIsLogin(true);
      } else {
        setResetError(data.message || 'Failed to reset password');
        showToast(data.message || 'Failed to reset password', 'error');
      }
    } catch (err) {
      setResetLoading(false);
      setResetError('Network error. Please try again.');
      showToast('Network error', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setErrorMsg('');
    
    if (!isLogin) {
      if (form.password !== form.confirmPassword) {
        setErrorMsg('Passwords do not match.');
        showToast('Passwords do not match.', 'error');
        setAuthLoading(false);
        return;
      }

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
      if (!passwordRegex.test(form.password)) {
        setErrorMsg('Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special character.');
        showToast('Password validation failed', 'error');
        setAuthLoading(false);
        return;
      }
    }

    let result;
    if (isLogin) {
      result = await login(form.email, form.password);
    } else {
      result = await register(form.name, form.email, form.password, form.phone);
    }
    
    setAuthLoading(false);
    
    if (result.success) {
      if (result.data.role === 'ADMIN') {
        showToast('👑 Welcome Admin! Opening Control Panel...', 'cart');
        navigate('/admin');
      } else {
        showToast('🎉 Successfully authenticated! Welcome back fertilizer parent.', 'cart');
        navigate('/');
      }
    } else {
      setErrorMsg(result.error || 'Authentication failed');
      showToast(result.error || 'Authentication failed', 'error');
    }
  };

  return (
    <div className="login-split-container">
      {/* LEFT PANE - Image & Branding */}
      <div className="login-left-pane">
        <img 
          src="/images/login.png" 
          alt="Lush green fertilizers" 
          style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} 
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.4) 100%)' }} />
        
        <Link 
          to="/" 
          style={{ 
            position: 'absolute', 
            top: '32px', 
            left: '32px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            textDecoration: 'none', 
            color: 'var(--white)', 
            fontWeight: 600,
            background: 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(8px)',
            padding: '8px 16px',
            borderRadius: '30px',
            border: '1px solid rgba(255,255,255,0.2)',
            transition: 'all 0.2s ease',
            zIndex: 10
          }}
        >
          <ArrowLeft size={18} />
          Back to Site
        </Link>

        <div style={{ position: 'absolute', top: '25%', left: '10%', right: '10%', color: 'var(--white)', zIndex: 10 }}>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '16px', lineHeight: 1.1 }}>
            Grow your own<br/>urban jungle.
          </h2>
          <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '400px', lineHeight: 1.5 }}>
            Join Sunttek Agriculture products and discover a world of beautiful, healthy fertilizers delivered right to your doorstep.
          </p>
          <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              'Expert Fertilizer Care Advice',
              'Secure & Fast Delivery',
              '100% Satisfaction Guarantee'
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1rem', fontWeight: 500, opacity: 0.95 }}>
                <CheckCircle size={20} color="#E8612C" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT PANE - Form */}
      <div className="login-right-pane">
        
        {/* Mobile Back Button (only shows when left pane is hidden) */}
        <div style={{ width: '90%', maxWidth: '640px', marginBottom: '24px' }} className="mobile-back-btn">
          <Link 
            to="/" 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              textDecoration: 'none', 
              color: 'var(--text-light)', 
              fontWeight: 600,
              fontSize: '0.9rem'
            }}
          >
            <ArrowLeft size={16} />
            Back to Site
          </Link>
        </div>

        <div style={{ width: '90%', maxWidth: '640px' }}>
          <div className="auth-logo" style={{ marginBottom: '32px' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
              <img
                src="/logo.png"
                alt="Sunttek Agriculture products Logo"
                style={{ height: 60, width: 'auto', objectFit: 'contain' }}
              />
            </Link>
          </div>

          <h1 className="auth-title" style={{ fontSize: '2rem', marginBottom: '8px' }}>{isLogin ? 'Welcome back! 🌿' : 'Join the family '}</h1>
          <p className="auth-subtitle" style={{ marginBottom: '32px', fontSize: '0.95rem' }}>
            {isLogin ? 'Sign in to your account to continue gardening' : 'Create your Sunttek Agriculture products account to start your fertilizer journey'}
          </p>

          {errorMsg && (
            <div style={{ background: '#FEE2E2', color: '#991B1B', padding: 12, borderRadius: 'var(--radius-md)', marginBottom: 24, fontSize: '0.85rem', fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" htmlFor="full-name">Full Name *</label>
                <input
                  id="full-name"
                  type="text"
                  className="form-input"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required={!isLogin}
                  style={{ height: '40px' }}
                />
              </div>
            )}

            <div style={{ display: !isLogin ? 'grid' : 'block', gridTemplateColumns: !isLogin ? '1fr 1fr' : '1fr', gap: !isLogin ? '12px' : '0' }}>
              {!isLogin && (
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label className="form-label" htmlFor="phone">Mobile Number *</label>
                  <input
                    id="phone"
                    type="tel"
                    className="form-input"
                    placeholder="Enter your mobile number"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    required={!isLogin}
                    style={{ height: '40px' }}
                  />
                </div>
              )}

              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" htmlFor="email">Email Address *</label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                  autoComplete="email"
                  style={{ height: '40px' }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: isLogin ? '16px' : '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="form-label" htmlFor="password" style={{ margin: 0 }}>Password *</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotModalOpen(true);
                      setResetStep(1);
                      setResetForm({ ...resetForm, email: form.email });
                      setResetError('');
                      setResetMsg('');
                    }}
                    style={{ background: 'none', border: 'none', fontSize: '0.85rem', color: 'var(--green-primary)', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  autoComplete="current-password"
                  style={{ height: '40px', paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label className="form-label" htmlFor="confirm-password" style={{ margin: 0 }}>Confirm Password *</label>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    id="confirm-password"
                    type={showPass ? 'text' : 'password'}
                    className="form-input"
                    placeholder="••••••••"
                    value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    required
                    style={{ height: '40px', paddingRight: 40 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer' }}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={authLoading} style={{ width: '100%', height: '46px', fontSize: '1rem', marginTop: isLogin ? '0px' : '4px', opacity: authLoading ? 0.7 : 1 }}>
              {authLoading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '0.95rem', color: 'var(--text-light)' }}>
            {isLogin ? (
              <p>Don't have an account? <button type="button" onClick={() => setIsLogin(false)} style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontWeight: 600, cursor: 'pointer', padding: 0 }}>Sign up</button></p>
            ) : (
              <p>Already have an account? <button type="button" onClick={() => setIsLogin(true)} style={{ background: 'none', border: 'none', color: 'var(--green-primary)', fontWeight: 600, cursor: 'pointer', padding: 0 }}>Sign in</button></p>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .mobile-back-btn {
          display: none;
        }
        @media (max-width: 899px) {
          .mobile-back-btn {
            display: block;
          }
        }
      `}</style>
      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20
          }}
          onClick={() => setForgotModalOpen(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 24,
              padding: '36px 40px',
              maxWidth: 440,
              width: '100%',
              boxShadow: '0 24px 48px rgba(0,0,0,0.22)',
              border: '1px solid var(--border-light)',
              position: 'relative'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setForgotModalOpen(false)}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: 'var(--off-white)',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-medium)'
              }}
            >
              <X size={18} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--green-pale)', color: 'var(--green-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <KeyRound size={28} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-dark)', margin: '0 0 6px' }}>
                Reset Your Password
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-medium)', margin: 0, lineHeight: 1.4 }}>
                {resetStep === 1
                  ? 'Enter your registered email address to receive a verification code.'
                  : `Enter the 6-digit verification code sent to ${resetForm.email} and set your new password.`}
              </p>
            </div>

            {resetError && (
              <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '10px 14px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 600, marginBottom: 16 }}>
                {resetError}
              </div>
            )}

            {resetMsg && (
              <div style={{ background: 'var(--green-pale)', color: 'var(--green-primary)', padding: '10px 14px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 700, marginBottom: 16, border: '1px solid var(--green-mint)' }}>
                {resetMsg}
              </div>
            )}

            {resetStep === 1 ? (
              <form onSubmit={handleSendResetCode}>
                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label">Registered Email Address *</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={resetForm.email}
                    onChange={e => setResetForm({ ...resetForm, email: e.target.value })}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={resetLoading}
                  style={{ width: '100%', height: 44, justifyContent: 'center', fontWeight: 700 }}
                >
                  {resetLoading ? 'Sending Code...' : 'Send Verification Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit}>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">6-Digit Verification Code (OTP) *</label>
                  <input
                    type="text"
                    maxLength={6}
                    className="form-input"
                    placeholder="e.g. 849204"
                    value={resetForm.otp}
                    onChange={e => setResetForm({ ...resetForm, otp: e.target.value })}
                    required
                    style={{ letterSpacing: '0.2em', fontWeight: 800, textAlign: 'center', fontSize: '1.1rem' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">New Password *</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={resetForm.newPassword}
                    onChange={e => setResetForm({ ...resetForm, newPassword: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label">Confirm New Password *</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={resetForm.confirmNewPassword}
                    onChange={e => setResetForm({ ...resetForm, confirmNewPassword: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setResetStep(1)}
                    style={{ flex: 1, height: 44, justifyContent: 'center' }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={resetLoading}
                    style={{ flex: 1.5, height: 44, justifyContent: 'center', fontWeight: 700 }}
                  >
                    {resetLoading ? 'Updating...' : 'Reset Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
