import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  User, 
  Phone, 
  Mail, 
  Lock, 
  ArrowLeft, 
  CheckCircle2, 
  KeyRound, 
  X, 
  Loader2, 
  Sparkles,
  Award,
  Truck,
  HelpCircle
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '', name: '', phone: '' });
  const [rememberMe, setRememberMe] = useState(true);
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
        setErrorMsg('Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.');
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
        showToast(isLogin ? '🌿 Welcome back to Sunttek Agriculture!' : '🎉 Account created successfully! Welcome to Sunttek.', 'cart');
        navigate('/');
      }
    } else {
      setErrorMsg(result.error || 'Authentication failed');
      showToast(result.error || 'Authentication failed', 'error');
    }
  };

  return (
    <div className="auth-root">
      
      {/* LEFT PANE - Premium Agriculture Visual & Highlights */}
      <div className="auth-left-pane">
        <div className="auth-hero-img-wrap">
          <img 
            src="/images/fertilizers-banner.png" 
            alt="Sunttek Agriculture Premium Fertilizers" 
            className="auth-hero-img"
          />
          <div className="auth-hero-gradient" />
        </div>
        
        {/* Floating Back Button */}
        <Link to="/" className="auth-back-btn">
          <ArrowLeft size={16} />
          <span>Back to Store</span>
        </Link>

        {/* Hero Content */}
        <div className="auth-hero-content">
          <div className="auth-brand-tag">
            <Sparkles size={14} /> SUNTTEK AGRICULTURE PRODUCTS
          </div>
          
          <h2 className="auth-hero-headline">
            Empower Your Soil.<br />
            <span>Multiply Your Harvest.</span>
          </h2>
          
          <p className="auth-hero-desc">
            Discover India's trusted organic manures, high-efficiency NPK formulations, micronutrients, and bio-growth boosters delivered directly from factory to farm.
          </p>
          
          <div className="auth-perks-list">
            <div className="auth-perk-item">
              <div className="auth-perk-icon"><Award size={18} /></div>
              <div>
                <strong>100% Lab-Certified Formulations</strong>
                <span>Pure quality micronutrients, bio-organic manure & soil enhancers</span>
              </div>
            </div>

            <div className="auth-perk-item">
              <div className="auth-perk-icon"><Truck size={18} /></div>
              <div>
                <strong>Fast & Secure Direct Delivery</strong>
                <span>Safe doorstep shipping with live order tracking</span>
              </div>
            </div>

            <div className="auth-perk-item">
              <div className="auth-perk-icon"><HelpCircle size={18} /></div>
              <div>
                <strong>Expert Agronomist Advice</strong>
                <span>Dedicated crop nutrition guidance for maximum yield</span>
              </div>
            </div>
          </div>

          <div className="auth-trust-pill">
            <span className="auth-trust-stars">★★★★★</span>
            <span>Trusted by <strong>10,000+</strong> Farmers & Gardeners across India</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANE - Clean Elevated Form */}
      <div className="auth-right-pane">
        
        {/* Mobile Header Link */}
        <div className="auth-mobile-header">
          <Link to="/" className="auth-mobile-back">
            <ArrowLeft size={16} /> Back to Store
          </Link>
        </div>

        <div className="auth-form-card">
          
          {/* Brand Logo */}
          <div className="auth-logo-center">
            <Link to="/" style={{ display: 'inline-block' }}>
              <img
                src="/logo.png"
                alt="Sunttek Agriculture Products"
                className="auth-logo-img"
              />
            </Link>
          </div>

          {/* Segmented Tab Switcher */}
          <div className="auth-tab-switch">
            <button 
              type="button"
              className={`auth-tab-btn ${isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(true); setErrorMsg(''); }}
            >
              Sign In
            </button>
            <button 
              type="button"
              className={`auth-tab-btn ${!isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(false); setErrorMsg(''); }}
            >
              Create Account
            </button>
          </div>

          {/* Header Title */}
          <div className="auth-header-text">
            <h2>{isLogin ? 'Welcome Back!' : 'Join Sunttek Agriculture'}</h2>
            <p>
              {isLogin 
                ? 'Sign in to access your orders, reward wallet, and crop consultations.' 
                : 'Create your account to unlock special agricultural discounts and easy ordering.'}
            </p>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="auth-error-banner">
              <X size={16} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Authentication Form */}
          <form onSubmit={handleSubmit} className="auth-form-elements">
            
            {!isLogin && (
              <div className="auth-field-group">
                <label className="auth-label" htmlFor="auth-name">
                  Full Name <span className="req">*</span>
                </label>
                <div className="auth-input-wrapper">
                  <User size={18} className="auth-input-icon" />
                  <input
                    id="auth-name"
                    type="text"
                    className="auth-input"
                    placeholder="e.g. Rameshwar Shinde"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            {!isLogin ? (
              <div className="auth-grid-fields">
                <div className="auth-field-group">
                  <label className="auth-label" htmlFor="auth-phone">
                    Mobile Number <span className="req">*</span>
                  </label>
                  <div className="auth-input-wrapper">
                    <Phone size={18} className="auth-input-icon" />
                    <input
                      id="auth-phone"
                      type="tel"
                      className="auth-input"
                      placeholder="10-digit mobile"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      required={!isLogin}
                    />
                  </div>
                </div>

                <div className="auth-field-group">
                  <label className="auth-label" htmlFor="auth-email">
                    Email Address <span className="req">*</span>
                  </label>
                  <div className="auth-input-wrapper">
                    <Mail size={18} className="auth-input-icon" />
                    <input
                      id="auth-email"
                      type="email"
                      className="auth-input"
                      placeholder="farmer@example.com"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="auth-field-group">
                <label className="auth-label" htmlFor="auth-email">
                  Email Address <span className="req">*</span>
                </label>
                <div className="auth-input-wrapper">
                  <Mail size={18} className="auth-input-icon" />
                  <input
                    id="auth-email"
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>
            )}

            <div className="auth-field-group">
              <div className="auth-label-row">
                <label className="auth-label" htmlFor="auth-password">
                  Password <span className="req">*</span>
                </label>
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
                    className="auth-forgot-link"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="auth-input-wrapper">
                <Lock size={18} className="auth-input-icon" />
                <input
                  id="auth-password"
                  type={showPass ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="auth-eye-btn"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="auth-field-group">
                <label className="auth-label" htmlFor="auth-confirm-password">
                  Confirm Password <span className="req">*</span>
                </label>
                <div className="auth-input-wrapper">
                  <ShieldCheck size={18} className="auth-input-icon" />
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPass ? 'text' : 'password'}
                    className="auth-input"
                    placeholder="Repeat your password"
                    value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="auth-eye-btn"
                    aria-label={showConfirmPass ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {isLogin && (
              <div className="auth-remember-row">
                <label className="auth-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={rememberMe} 
                    onChange={e => setRememberMe(e.target.checked)} 
                    className="auth-checkbox"
                  />
                  <span>Keep me signed in</span>
                </label>
              </div>
            )}

            {/* Primary Action Button */}
            <button 
              type="submit" 
              className="auth-submit-btn" 
              disabled={authLoading}
            >
              {authLoading ? (
                <>
                  <Loader2 size={18} className="spin-icon" />
                  <span>Please wait...</span>
                </>
              ) : isLogin ? (
                <span>Sign In to Account</span>
              ) : (
                <span>Create Free Account</span>
              )}
            </button>
          </form>

          {/* Bottom Switch Link */}
          <div className="auth-switch-footer">
            {isLogin ? (
              <p>
                New to Sunttek Agriculture?{' '}
                <button 
                  type="button" 
                  onClick={() => { setIsLogin(false); setErrorMsg(''); }}
                  className="auth-inline-switch"
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button 
                  type="button" 
                  onClick={() => { setIsLogin(true); setErrorMsg(''); }}
                  className="auth-inline-switch"
                >
                  Sign in here
                </button>
              </p>
            )}
          </div>

          {/* Security Badge */}
          <div className="auth-security-badge">
            <ShieldCheck size={16} color="#0B4736" />
            <span>256-Bit SSL Encrypted & Secure Authentication</span>
          </div>

        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div
          className="auth-modal-overlay"
          onClick={() => setForgotModalOpen(false)}
        >
          <div
            className="auth-modal-box"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setForgotModalOpen(false)}
              className="auth-modal-close"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div className="auth-modal-icon-circle">
                <KeyRound size={26} />
              </div>
              <h3 className="auth-modal-title">
                Reset Your Password
              </h3>
              <p className="auth-modal-desc">
                {resetStep === 1
                  ? 'Enter your registered email address to receive a secure 6-digit verification code.'
                  : `Enter the 6-digit verification code sent to ${resetForm.email} and set your new password.`}
              </p>
            </div>

            {resetError && (
              <div className="auth-modal-alert-error">
                {resetError}
              </div>
            )}

            {resetMsg && (
              <div className="auth-modal-alert-success">
                {resetMsg}
              </div>
            )}

            {resetStep === 1 ? (
              <form onSubmit={handleSendResetCode}>
                <div className="auth-field-group" style={{ marginBottom: 20 }}>
                  <label className="auth-label">Registered Email Address <span className="req">*</span></label>
                  <div className="auth-input-wrapper">
                    <Mail size={18} className="auth-input-icon" />
                    <input
                      type="email"
                      className="auth-input"
                      placeholder="farmer@example.com"
                      value={resetForm.email}
                      onChange={e => setResetForm({ ...resetForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={resetLoading}
                >
                  {resetLoading ? (
                    <>
                      <Loader2 size={18} className="spin-icon" />
                      <span>Sending Code...</span>
                    </>
                  ) : (
                    <span>Send Verification Code</span>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit}>
                <div className="auth-field-group" style={{ marginBottom: 14 }}>
                  <label className="auth-label">6-Digit Verification Code (OTP) <span className="req">*</span></label>
                  <input
                    type="text"
                    maxLength={6}
                    className="auth-input text-center font-mono"
                    placeholder="••••••"
                    value={resetForm.otp}
                    onChange={e => setResetForm({ ...resetForm, otp: e.target.value })}
                    required
                    style={{ letterSpacing: '0.3em', fontWeight: 800, textAlign: 'center', fontSize: '1.2rem' }}
                  />
                </div>

                <div className="auth-field-group" style={{ marginBottom: 14 }}>
                  <label className="auth-label">New Password <span className="req">*</span></label>
                  <div className="auth-input-wrapper">
                    <Lock size={18} className="auth-input-icon" />
                    <input
                      type="password"
                      className="auth-input"
                      placeholder="At least 8 characters"
                      value={resetForm.newPassword}
                      onChange={e => setResetForm({ ...resetForm, newPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="auth-field-group" style={{ marginBottom: 20 }}>
                  <label className="auth-label">Confirm New Password <span className="req">*</span></label>
                  <div className="auth-input-wrapper">
                    <ShieldCheck size={18} className="auth-input-icon" />
                    <input
                      type="password"
                      className="auth-input"
                      placeholder="Repeat new password"
                      value={resetForm.confirmNewPassword}
                      onChange={e => setResetForm({ ...resetForm, confirmNewPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button
                    type="button"
                    className="auth-secondary-btn"
                    onClick={() => setResetStep(1)}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={resetLoading}
                    style={{ flex: 1.5 }}
                  >
                    {resetLoading ? 'Updating...' : 'Set Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Styled JSX */}
      <style>{`
        .auth-root {
          display: flex;
          min-height: 100vh;
          background: #FAF7F2;
          font-family: inherit;
        }

        /* --- Left Hero Pane --- */
        .auth-left-pane {
          flex: 1.1;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: clamp(32px, 5vw, 64px);
          overflow: hidden;
          color: #FFFFFF;
        }

        .auth-hero-img-wrap {
          position: absolute;
          inset: 0;
          z-index: 1;
        }

        .auth-hero-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center center;
          transform: scale(1.03);
          filter: brightness(0.92);
        }

        .auth-hero-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            170deg, 
            rgba(7, 22, 16, 0.75) 0%, 
            rgba(11, 40, 28, 0.85) 50%, 
            rgba(6, 17, 12, 0.95) 100%
          );
        }

        .auth-back-btn {
          position: absolute;
          top: 36px;
          left: 36px;
          z-index: 10;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #FFFFFF;
          text-decoration: none;
          font-size: 0.88rem;
          font-weight: 700;
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.22);
          padding: 8px 18px;
          borderRadius: 100px;
          transition: all 0.25s ease;
        }

        .auth-back-btn:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: translateX(-3px);
        }

        .auth-hero-content {
          position: relative;
          z-index: 10;
          max-width: 540px;
        }

        .auth-brand-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #FF7B1A;
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          background: rgba(255, 123, 26, 0.12);
          border: 1px solid rgba(255, 123, 26, 0.3);
          padding: 6px 14px;
          border-radius: 100px;
          margin-bottom: 20px;
        }

        .auth-hero-headline {
          font-family: var(--font-display);
          font-size: clamp(2rem, 3.8vw, 3.2rem);
          line-height: 1.1;
          font-weight: 800;
          margin: 0 0 16px 0;
          letter-spacing: -0.02em;
        }

        .auth-hero-headline span {
          color: #FF8F3D;
        }

        .auth-hero-desc {
          font-size: 1rem;
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.85);
          margin: 0 0 28px 0;
        }

        .auth-perks-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 32px;
        }

        .auth-perk-item {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(8px);
          padding: 12px 18px;
          border-radius: 16px;
        }

        .auth-perk-icon {
          background: #FF6A00;
          color: #FFFFFF;
          width: 32px;
          height: 32px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(255, 106, 0, 0.3);
        }

        .auth-perk-item strong {
          display: block;
          font-size: 0.92rem;
          color: #FFFFFF;
          margin-bottom: 2px;
        }

        .auth-perk-item span {
          display: block;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.7);
        }

        .auth-trust-pill {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 0.82rem;
          color: rgba(255, 255, 255, 0.9);
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 8px 16px;
          border-radius: 100px;
        }

        .auth-trust-stars {
          color: #FFB800;
          letter-spacing: 2px;
        }

        /* --- Right Form Pane --- */
        .auth-right-pane {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: clamp(28px, 4vw, 56px);
          background: #FAF7F2;
        }

        .auth-mobile-header {
          display: none;
          width: 100%;
          max-width: 480px;
          margin-bottom: 20px;
        }

        .auth-mobile-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #4A5D54;
          font-size: 0.88rem;
          font-weight: 700;
          text-decoration: none;
        }

        .auth-form-card {
          width: 100%;
          max-width: 460px;
          background: #FFFFFF;
          border-radius: 28px;
          padding: clamp(28px, 4vw, 40px);
          box-shadow: 0 20px 50px rgba(18, 36, 30, 0.07);
          border: 1px solid rgba(18, 36, 30, 0.06);
          box-sizing: border-box;
        }

        .auth-logo-center {
          text-align: center;
          margin-bottom: 24px;
        }

        .auth-logo-img {
          height: 52px;
          width: auto;
          object-fit: contain;
        }

        .auth-tab-switch {
          display: flex;
          background: #F1EFE9;
          border-radius: 100px;
          padding: 4px;
          margin-bottom: 24px;
          gap: 4px;
        }

        .auth-tab-btn {
          flex: 1;
          border: none;
          background: transparent;
          color: #4A5D54;
          font-size: 0.88rem;
          font-weight: 700;
          padding: 10px 16px;
          border-radius: 100px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .auth-tab-btn.active {
          background: #12241E;
          color: #FFFFFF;
          box-shadow: 0 4px 12px rgba(18, 36, 30, 0.15);
        }

        .auth-header-text {
          margin-bottom: 24px;
          text-align: center;
        }

        .auth-header-text h2 {
          font-family: var(--font-display);
          font-size: 1.65rem;
          font-weight: 800;
          color: #12241E;
          margin: 0 0 6px 0;
          letter-spacing: -0.01em;
        }

        .auth-header-text p {
          font-size: 0.88rem;
          color: #63776D;
          margin: 0;
          line-height: 1.5;
        }

        .auth-error-banner {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #FEF2F2;
          color: #991B1B;
          border: 1px solid #FCA5A5;
          padding: 12px 16px;
          border-radius: 14px;
          font-size: 0.84rem;
          font-weight: 600;
          margin-bottom: 20px;
        }

        .auth-form-elements {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .auth-field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .auth-grid-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .auth-label {
          font-size: 0.82rem;
          font-weight: 700;
          color: #12241E;
          letter-spacing: 0.02em;
        }

        .auth-label .req {
          color: #EF4444;
        }

        .auth-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .auth-forgot-link {
          background: none;
          border: none;
          font-size: 0.8rem;
          font-weight: 700;
          color: #0B4736;
          cursor: pointer;
          padding: 0;
          transition: color 0.2s;
        }

        .auth-forgot-link:hover {
          color: #FF6A00;
          text-decoration: underline;
        }

        .auth-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .auth-input-icon {
          position: absolute;
          left: 14px;
          color: #94A3B8;
          pointer-events: none;
        }

        .auth-input {
          width: 100%;
          height: 44px;
          background: #F8FAFC;
          border: 1.5px solid #E2E8F0;
          border-radius: 12px;
          padding: 0 14px 0 42px;
          font-size: 0.92rem;
          color: #12241E;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
          font-family: inherit;
        }

        .auth-input:focus {
          background: #FFFFFF;
          border-color: #0B4736;
          box-shadow: 0 0 0 3px rgba(11, 71, 54, 0.12);
        }

        .auth-eye-btn {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          color: #94A3B8;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }

        .auth-eye-btn:hover {
          color: #12241E;
        }

        .auth-remember-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: -4px;
        }

        .auth-checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.84rem;
          color: #4A5D54;
          cursor: pointer;
          user-select: none;
        }

        .auth-checkbox {
          accent-color: #0B4736;
          width: 16px;
          height: 16px;
          cursor: pointer;
        }

        .auth-submit-btn {
          width: 100%;
          height: 48px;
          background: linear-gradient(135deg, #FF6A00 0%, #E85D00 100%);
          color: #FFFFFF;
          border: none;
          border-radius: 100px;
          font-size: 0.95rem;
          font-weight: 800;
          letter-spacing: 0.03em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 8px 20px rgba(255, 106, 0, 0.3);
          transition: all 0.25s ease;
          margin-top: 4px;
        }

        .auth-submit-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #FF7B1A 0%, #F06500 100%);
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(255, 106, 0, 0.4);
        }

        .auth-submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spin-icon {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          100% { transform: rotate(360deg); }
        }

        .auth-switch-footer {
          text-align: center;
          margin-top: 20px;
          font-size: 0.88rem;
          color: #63776D;
        }

        .auth-inline-switch {
          background: none;
          border: none;
          color: #FF6A00;
          font-weight: 800;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
        }

        .auth-security-badge {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 0.75rem;
          color: #63776D;
          font-weight: 600;
          margin-top: 24px;
          padding-top: 16px;
          border-top: 1px solid rgba(18, 36, 30, 0.06);
        }

        /* --- Modal Styles --- */
        .auth-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(15, 23, 42, 0.75);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .auth-modal-box {
          background: #FFFFFF;
          border-radius: 28px;
          padding: 36px 32px;
          max-width: 440px;
          width: 100%;
          box-shadow: 0 28px 60px rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(18, 36, 30, 0.08);
          position: relative;
        }

        .auth-modal-close {
          position: absolute;
          top: 18px;
          right: 18px;
          background: #F1EFE9;
          border: none;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #4A5D54;
          transition: background 0.2s;
        }

        .auth-modal-close:hover {
          background: #E2DFD6;
          color: #12241E;
        }

        .auth-modal-icon-circle {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: rgba(11, 71, 54, 0.1);
          color: #0B4736;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 14px;
        }

        .auth-modal-title {
          font-family: var(--font-display);
          font-size: 1.4rem;
          font-weight: 800;
          color: #12241E;
          margin: 0 0 6px 0;
        }

        .auth-modal-desc {
          font-size: 0.85rem;
          color: #4A5D54;
          margin: 0;
          line-height: 1.5;
        }

        .auth-modal-alert-error {
          background: #FEE2E2;
          color: #991B1B;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 0.82rem;
          font-weight: 600;
          margin-bottom: 16px;
        }

        .auth-modal-alert-success {
          background: #DCFCE7;
          color: #166534;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 0.82rem;
          font-weight: 700;
          margin-bottom: 16px;
        }

        .auth-secondary-btn {
          flex: 1;
          height: 44px;
          background: #F1EFE9;
          color: #12241E;
          border: 1px solid rgba(18, 36, 30, 0.15);
          border-radius: 100px;
          font-weight: 700;
          font-size: 0.88rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .auth-secondary-btn:hover {
          background: #E5E2D9;
        }

        /* --- Responsive Media Queries --- */
        @media (max-width: 960px) {
          .auth-left-pane {
            display: none;
          }
          .auth-right-pane {
            padding: 32px 20px;
          }
          .auth-mobile-header {
            display: block;
          }
          .auth-grid-fields {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
