import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
  HelpCircle,
  Check,
  MessageSquare,
  Smartphone
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';

const LoginPage = () => {
  const { t } = useTranslation();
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
  const [resetForm, setResetForm] = useState({ identifier: '', email: '', otp: '', newPassword: '', confirmNewPassword: '', resetKey: '', maskedPhone: '' });
  const [showResetPass, setShowResetPass] = useState(false);
  const [showResetConfirmPass, setShowResetConfirmPass] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetTimer, setResetTimer] = useState(60);
  const [canResetResend, setCanResetResend] = useState(false);
  
  // WhatsApp Registration OTP Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [whatsappOtp, setWhatsappOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpTimer, setOtpTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [devOtp, setDevOtp] = useState('');

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');
  const { showToast } = useToast();
  const { login, register, sendRegistrationOtp, verifyRegistrationOtp, resendRegistrationOtp, user } = useAuth();

  useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else if (redirect) navigate(redirect);
      else navigate('/');
    }
  }, [user, navigate, redirect]);

  // Countdown timer for WhatsApp OTP resend
  useEffect(() => {
    let interval;
    if (otpModalOpen && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    } else if (otpTimer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [otpModalOpen, otpTimer]);

  // Countdown timer for Forgot Password OTP resend
  useEffect(() => {
    let interval;
    if (forgotModalOpen && resetStep === 2 && resetTimer > 0) {
      interval = setInterval(() => {
        setResetTimer(prev => prev - 1);
      }, 1000);
    } else if (resetTimer === 0) {
      setCanResetResend(true);
    }
    return () => clearInterval(interval);
  }, [forgotModalOpen, resetStep, resetTimer]);

  const handleSendResetCode = async (e) => {
    if (e) e.preventDefault();
    const input = (resetForm.identifier || resetForm.email || '').trim();
    if (!input) {
      setResetError('Please enter your registered mobile number or email address');
      return;
    }
    setResetLoading(true);
    setResetError('');
    setResetMsg('');

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: input })
      });
      const data = await res.json();
      setResetLoading(false);

      if (res.ok && data.success) {
        setResetMsg(data.message);
        setResetForm(prev => ({
          ...prev,
          otp: '',
          resetKey: data.resetKey || '',
          maskedPhone: data.maskedPhone || '',
          email: data.email || prev.email
        }));
        setResetStep(2);
        setResetTimer(60);
        setCanResetResend(false);
        showToast(data.message || '🔑 Verification code sent on WhatsApp!', 'cart');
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
    if (e) e.preventDefault();
    if (!resetForm.otp || resetForm.otp.trim().length !== 6) {
      setResetError('Please enter the 6-digit verification code received on WhatsApp');
      showToast('Enter 6-digit OTP code', 'error');
      return;
    }

    if (resetForm.newPassword !== resetForm.confirmNewPassword) {
      setResetError('New passwords do not match');
      showToast('Passwords do not match', 'error');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    if (!passwordRegex.test(resetForm.newPassword)) {
      setResetError('Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.');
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
          resetKey: resetForm.resetKey,
          identifier: resetForm.identifier || resetForm.email,
          otp: resetForm.otp.trim(),
          newPassword: resetForm.newPassword
        })
      });
      const data = await res.json();
      setResetLoading(false);

      if (res.ok && data.success) {
        showToast('🎉 Password reset successfully! Please log in.', 'cart');
        if (data.email) {
          setForm(prev => ({ ...prev, email: data.email, password: '' }));
        }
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
      if (!form.phone || form.phone.trim().replace(/\D/g, '').length < 10) {
        setErrorMsg('Please enter a valid 10-digit WhatsApp phone number.');
        showToast('Valid WhatsApp number required', 'error');
        setAuthLoading(false);
        return;
      }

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

      // Direct user registration without OTP
      const result = await register(form.name, form.email, form.password, form.phone);
      setAuthLoading(false);

      if (result.success) {
        showToast('🎉 Account created successfully! Welcome to Sunttek!', 'cart');
        if (result.data?.role === 'ADMIN') {
          navigate('/admin');
        } else {
          navigate(redirect || '/');
        }
      } else {
        setErrorMsg(result.error || 'Failed to create account. Please check details and try again.');
        showToast(result.error || 'Failed to create account', 'error');
      }
      return;
    }

    // Login flow
    const result = await login(form.email, form.password);
    setAuthLoading(false);
    
    if (result.success) {
      if (result.data.role === 'ADMIN') {
        showToast('👑 Welcome Admin! Opening Control Panel...', 'cart');
        navigate('/admin');
      } else {
        showToast('🌿 Welcome back to Sunttek Agriculture!', 'cart');
        navigate(redirect || '/');
      }
    } else {
      setErrorMsg(result.error || 'Authentication failed');
      showToast(result.error || 'Authentication failed', 'error');
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (!whatsappOtp || whatsappOtp.trim().length !== 6) {
      setOtpError('Please enter the 6-digit OTP code received on WhatsApp');
      return;
    }

    setOtpLoading(true);
    setOtpError('');

    const res = await verifyRegistrationOtp(form.phone, whatsappOtp.trim());
    setOtpLoading(false);

    if (res.success) {
      setOtpModalOpen(false);
      showToast('🎉 WhatsApp verified! Welcome to Sunttek Agro.', 'cart');
      if (res.data?.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate(redirect || '/');
      }
    } else {
      setOtpError(res.error || 'Invalid verification code. Please check and try again.');
      showToast(res.error || 'Invalid OTP code', 'error');
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    setOtpLoading(true);
    setOtpError('');

    const res = await resendRegistrationOtp(form.phone);
    setOtpLoading(false);

    if (res.success) {
      setOtpTimer(60);
      setCanResend(false);
      if (res.devOtp) {
        setDevOtp(res.devOtp);
        console.log(`[DEV OTP RESEND] New code: ${res.devOtp}`);
        showToast(`📲 New OTP sent! Code: ${res.devOtp}`, 'cart');
      } else {
        showToast('📲 New OTP code sent to your WhatsApp!', 'cart');
      }
    } else {
      const errorMsgText = res.error && res.error.toLowerCase().includes('otp not sent')
        ? res.error
        : `OTP not sent: ${res.error || 'Failed to resend code'}`;
      setOtpError(errorMsgText);
      showToast(errorMsgText, 'error');
    }
  };

  return (
    <div className="auth-viewport">
      
      {/* LEFT PANE - Scenic Agriculture Atmosphere */}
      <div className="auth-left-pane">
        <div className="auth-hero-img-wrap">
          <img 
            src="/images/auth-hero.jpg" 
            alt="Sunttek Agriculture Fertile Fields" 
            className="auth-hero-img"
          />
          <div className="auth-hero-gradient" />
        </div>
        
        {/* Floating Back Button */}
        <Link to="/" className="auth-back-btn">
          <ArrowLeft size={15} />
          <span>{t('auth.backToStore', 'Back to Store')}</span>
        </Link>

        {/* Hero Copy Content */}
        <div className="auth-hero-content">
          <div className="auth-brand-tag">
            <Sparkles size={13} /> {t('auth.brandTag', 'SUNTTEK AGRICULTURE PRODUCTS')}
          </div>
          
          <h2 className="auth-hero-headline">
            {t('auth.heroHeadline1', 'Empower Your Harvest.')}<br />
            <span>{t('auth.heroHeadline2', 'Nurture Pure Growth.')}</span>
          </h2>
          
          <p className="auth-hero-desc">
            {t('auth.heroDesc', "Access India's trusted organic fertilizers, micronutrients, bio-growth boosters, and soil enhancers with specialized agricultural guidance.")}
          </p>
          
          <div className="auth-perks-list">
            <div className="auth-perk-item">
              <div className="auth-perk-icon"><Award size={15} /></div>
              <span><strong>{t('auth.perk1Title', '100% Lab-Tested')}</strong> {t('auth.perk1Desc', 'Pure micronutrients & organic formulations')}</span>
            </div>

            <div className="auth-perk-item">
              <div className="auth-perk-icon"><Truck size={15} /></div>
              <span><strong>{t('auth.perk2Title', 'Fast & Secure Delivery')}</strong> {t('auth.perk2Desc', 'Doorstep delivery across all agricultural zones')}</span>
            </div>

            <div className="auth-perk-item">
              <div className="auth-perk-icon"><HelpCircle size={15} /></div>
              <span><strong>{t('auth.perk3Title', 'Agronomist Support')}</strong> {t('auth.perk3Desc', 'Expert crop consultation & soil care guidance')}</span>
            </div>
          </div>

          <div className="auth-trust-pill">
            <span className="auth-trust-stars">★★★★★</span>
            <span>{t('auth.trustedBy', 'Trusted by 10,000+ Farmers & Gardeners')}</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANE - Compact & Refined Auth Card */}
      <div className="auth-right-pane">
        
        {/* Mobile Header Link */}
        <div className="auth-mobile-header">
          <Link to="/" className="auth-mobile-back">
            <ArrowLeft size={15} /> {t('auth.backToStore', 'Back to Store')}
          </Link>
        </div>

        <div className="auth-card-container">
          
          {/* Logo */}
          <div className="auth-logo-box">
            <Link to="/">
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
              {t('auth.signInTab', 'Sign In')}
            </button>
            <button 
              type="button"
              className={`auth-tab-btn ${!isLogin ? 'active' : ''}`}
              onClick={() => { setIsLogin(false); setErrorMsg(''); }}
            >
              {t('auth.createAccountTab', 'Create Account')}
            </button>
          </div>

          {/* Header Title */}
          <div className="auth-header-text">
            <h2>{isLogin ? t('auth.loginTitle', 'Welcome Back') : t('auth.joinSunttek', 'Join Sunttek Agriculture')}</h2>
            <p>
              {isLogin 
                ? t('auth.loginSubtitle', 'Sign in to access your orders, reward wallet, and crop consultations.') 
                : t('auth.joinDesc', 'Create your account to unlock special agricultural discounts and easy ordering.')}
            </p>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="auth-error-banner">
              <X size={14} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form-grid">
            
            {/* Create Account Fields */}
            {!isLogin && (
              <div className="auth-row-2col">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-name">
                    {t('auth.fullName', 'Full Name')} <span className="req">*</span>
                  </label>
                  <div className="auth-input-box">
                    <User size={15} className="auth-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="auth-input"
                      placeholder={t('auth.fullNamePlaceholder', 'e.g. Rameshwar')}
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      required={!isLogin}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-phone">
                    {t('auth.mobileNumber', 'Mobile Number')} <span className="req">*</span>
                  </label>
                  <div className="auth-phone-group">
                    <span className="auth-phone-prefix">🇮🇳 +91</span>
                    <input
                      id="auth-phone"
                      type="tel"
                      maxLength={10}
                      className="auth-phone-input"
                      placeholder="98765 43210"
                      value={form.phone}
                      onChange={e => {
                        let val = e.target.value.replace(/\D/g, '');
                        // If user typed or pasted 91 at start and total length > 10, strip leading 91
                        if (val.startsWith('91') && val.length > 10) {
                          val = val.slice(2);
                        }
                        setForm({ ...form, phone: val.slice(0, 10) });
                      }}
                      required={!isLogin}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="auth-field">
              <label className="auth-label" htmlFor="auth-email">
                {t('auth.emailAddress', 'Email Address')} <span className="req">*</span>
              </label>
              <div className="auth-input-box">
                <Mail size={15} className="auth-icon" />
                <input
                  id="auth-email"
                  type="email"
                  className="auth-input"
                  placeholder={t('auth.emailPlaceholder', 'farmer@example.com')}
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password Fields */}
            {!isLogin ? (
              <div className="auth-row-2col">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-password">
                    {t('auth.password', 'Password')} <span className="req">*</span>
                  </label>
                  <div className="auth-input-box">
                    <Lock size={15} className="auth-icon" />
                    <input
                      id="auth-password"
                      type={showPass ? 'text' : 'password'}
                      className="auth-input pr-eye"
                      placeholder={t('auth.password', 'Password')}
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="auth-eye"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-confirm-password">
                    {t('auth.confirmPassword', 'Confirm')} <span className="req">*</span>
                  </label>
                  <div className="auth-input-box">
                    <ShieldCheck size={15} className="auth-icon" />
                    <input
                      id="auth-confirm-password"
                      type={showConfirmPass ? 'text' : 'password'}
                      className="auth-input pr-eye"
                      placeholder={t('auth.confirmPassword', 'Confirm')}
                      value={form.confirmPassword}
                      onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="auth-eye"
                      aria-label={showConfirmPass ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="auth-field">
                <div className="auth-label-flex">
                  <label className="auth-label" htmlFor="auth-password">
                    {t('auth.password', 'Password')} <span className="req">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotModalOpen(true);
                      setResetStep(1);
                      setResetForm({ ...resetForm, email: form.email });
                      setResetError('');
                      setResetMsg('');
                    }}
                    className="auth-forgot-btn"
                  >
                    {t('auth.forgotPassword', 'Forgot Password?')}
                  </button>
                </div>
                <div className="auth-input-box">
                  <Lock size={15} className="auth-icon" />
                  <input
                    id="auth-password"
                    type={showPass ? 'text' : 'password'}
                    className="auth-input pr-eye"
                    placeholder={t('auth.passwordPlaceholder', 'Enter password')}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="auth-eye"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            )}

            {isLogin && (
              <div className="auth-remember-box">
                <label className="auth-check-label">
                  <input 
                    type="checkbox" 
                    checked={rememberMe} 
                    onChange={e => setRememberMe(e.target.checked)} 
                    className="auth-check-input"
                  />
                  <span>{t('auth.keepSignedIn', 'Keep me signed in')}</span>
                </label>
              </div>
            )}

            {/* Submit CTA */}
            <button 
              type="submit" 
              className="auth-submit-action" 
              disabled={authLoading}
            >
              {authLoading ? (
                <>
                  <Loader2 size={16} className="spin-fast" />
                  <span>{t('auth.pleaseWait', 'Please wait...')}</span>
                </>
              ) : isLogin ? (
                <span>{t('auth.signInBtn', 'Sign In to Account')}</span>
              ) : (
                <span>{t('auth.createAccountBtn', 'Create Account')}</span>
              )}
            </button>
          </form>

          {/* Switch Link */}
          <div className="auth-bottom-switch">
            {isLogin ? (
              <p>
                {t('auth.newToSunttek', 'New to Sunttek?')}{' '}
                <button 
                  type="button" 
                  onClick={() => { setIsLogin(false); setErrorMsg(''); }}
                  className="auth-switch-link"
                >
                  {t('auth.createAccountLink', 'Create an account')}
                </button>
              </p>
            ) : (
              <p>
                {t('auth.alreadyHaveAccount', 'Already have an account?')}{' '}
                <button 
                  type="button" 
                  onClick={() => { setIsLogin(true); setErrorMsg(''); }}
                  className="auth-switch-link"
                >
                  {t('auth.signInHere', 'Sign in here')}
                </button>
              </p>
            )}
          </div>

          {/* Trust Badge */}
          <div className="auth-trust-footer">
            <ShieldCheck size={14} color="#0B4736" />
            <span>{t('auth.sslSecure', '256-Bit SSL Encrypted & Certified Secure')}</span>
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
              <X size={16} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div className="auth-modal-icon-circle" style={{ background: '#E8F5E9', color: '#0B4736', border: '1.5px solid #A7F3D0' }}>
                <KeyRound size={22} />
              </div>
              <h3 className="auth-modal-title">
                {resetStep === 1 ? t('auth.resetViaWhatsApp', 'Reset Password via WhatsApp') : t('auth.verifyCodeSetPassword', 'Verify Code & Set Password')}
              </h3>
              <p className="auth-modal-desc">
                {resetStep === 1
                  ? t('auth.resetStep1Desc', 'Enter your registered mobile number or email address. We will dispatch a 6-digit OTP verification code to your WhatsApp.')
                  : t('auth.resetStep2Desc', `Enter the 6-digit verification code sent to your WhatsApp ${resetForm.maskedPhone ? `(${resetForm.maskedPhone})` : ''} and choose a new password.`, { maskedPhone: resetForm.maskedPhone ? `(${resetForm.maskedPhone})` : '' })}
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
              <form onSubmit={handleSendResetCode} className="auth-form-grid">
                <div className="auth-field">
                  <label className="auth-label">{t('auth.registeredPhoneOrEmail', 'Registered Mobile Number or Email')} <span className="req">*</span></label>
                  <div className="auth-input-box">
                    <User size={15} className="auth-icon" />
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="e.g. 9876543210 or farmer@example.com"
                      value={resetForm.identifier}
                      onChange={e => setResetForm({ ...resetForm, identifier: e.target.value })}
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-submit-action"
                  disabled={resetLoading}
                  style={{ marginTop: 8 }}
                >
                  {resetLoading ? (
                    <>
                      <Loader2 size={16} className="spin-fast" />
                      <span>{t('auth.sendingOtp', 'Sending OTP...')}</span>
                    </>
                  ) : (
                    <span>{t('auth.sendVerificationCode', 'Send Verification Code')}</span>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="auth-form-grid">
                <div className="auth-field">
                  <label className="auth-label">{t('auth.whatsappOtpCode', '6-Digit WhatsApp OTP Code')} <span className="req">*</span></label>
                  <input
                    type="text"
                    maxLength={6}
                    className="auth-input text-center"
                    placeholder="••••••"
                    value={resetForm.otp}
                    onChange={e => setResetForm({ ...resetForm, otp: e.target.value.replace(/\D/g, '') })}
                    required
                    autoFocus
                    style={{ letterSpacing: '0.3em', fontWeight: 800, textAlign: 'center', fontSize: '1.25rem', height: 48 }}
                  />
                </div>

                {/* Resend Action */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#6B7280', margin: '-4px 0 6px' }}>
                  <span>{t('auth.didntReceiveCode', "Didn't receive the code?")}</span>
                  {resetTimer > 0 ? (
                    <span style={{ fontWeight: 600, color: '#9CA3AF' }}>{t('auth.resendIn', `Resend in ${resetTimer}s`, { seconds: resetTimer })}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendResetCode}
                      disabled={resetLoading}
                      style={{ background: 'none', border: 'none', color: '#0B4736', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                      {t('auth.resendOnWhatsApp', 'Resend on WhatsApp')}
                    </button>
                  )}
                </div>

                <div className="auth-field">
                  <label className="auth-label">{t('auth.newPassword', 'New Password')} <span className="req">*</span></label>
                  <div className="auth-input-box">
                    <Lock size={15} className="auth-icon" />
                    <input
                      type={showResetPass ? 'text' : 'password'}
                      className="auth-input"
                      placeholder="Min 8 chars with uppercase, number & symbol"
                      value={resetForm.newPassword}
                      onChange={e => setResetForm({ ...resetForm, newPassword: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPass(!showResetPass)}
                      className="auth-eye"
                      aria-label="Toggle password visibility"
                    >
                      {showResetPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label">{t('auth.confirmNewPassword', 'Confirm New Password')} <span className="req">*</span></label>
                  <div className="auth-input-box">
                    <ShieldCheck size={15} className="auth-icon" />
                    <input
                      type={showResetConfirmPass ? 'text' : 'password'}
                      className="auth-input"
                      placeholder="Repeat new password"
                      value={resetForm.confirmNewPassword}
                      onChange={e => setResetForm({ ...resetForm, confirmNewPassword: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetConfirmPass(!showResetConfirmPass)}
                      className="auth-eye"
                      aria-label="Toggle password visibility"
                    >
                      {showResetConfirmPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button
                    type="button"
                    className="auth-modal-back-btn"
                    onClick={() => setResetStep(1)}
                  >
                    {t('common.back', 'Back')}
                  </button>
                  <button
                    type="submit"
                    className="auth-submit-action"
                    disabled={resetLoading}
                    style={{ flex: 1.5 }}
                  >
                    {resetLoading ? (
                      <>
                        <Loader2 size={16} className="spin-fast" />
                        <span>{t('auth.pleaseWait', 'Please wait...')}</span>
                      </>
                    ) : (
                      <span>{t('auth.resetPasswordAndSignIn', 'Reset Password & Sign In')}</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}



      {/* Embedded High Performance Styles */}
      <style>{`
        .auth-viewport {
          display: flex;
          height: 100vh;
          max-height: 100vh;
          width: 100vw;
          overflow: hidden;
          background: #FAF7F2;
          font-family: inherit;
        }

        /* --- Left Pane --- */
        .auth-left-pane {
          flex: 1.15;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: clamp(24px, 4vw, 48px);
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
          filter: brightness(0.92);
        }

        .auth-hero-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            175deg, 
            rgba(5, 20, 14, 0.65) 0%, 
            rgba(8, 32, 22, 0.8) 45%, 
            rgba(3, 12, 8, 0.94) 100%
          );
        }

        .auth-back-btn {
          position: absolute;
          top: 24px;
          left: 24px;
          z-index: 10;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #FFFFFF;
          text-decoration: none;
          font-size: 0.82rem;
          font-weight: 700;
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.22);
          padding: 6px 14px;
          border-radius: 100px;
          transition: all 0.2s ease;
        }

        .auth-back-btn:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: translateX(-2px);
        }

        .auth-hero-content {
          position: relative;
          z-index: 10;
          max-width: 480px;
        }

        .auth-brand-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #FF7B1A;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          background: rgba(255, 123, 26, 0.14);
          border: 1px solid rgba(255, 123, 26, 0.35);
          padding: 4px 12px;
          border-radius: 100px;
          margin-bottom: 12px;
        }

        .auth-hero-headline {
          font-family: var(--font-display);
          font-size: clamp(1.8rem, 3.2vw, 2.6rem);
          line-height: 1.1;
          font-weight: 800;
          margin: 0 0 10px 0;
          letter-spacing: -0.02em;
        }

        .auth-hero-headline span {
          color: #FF8F3D;
        }

        .auth-hero-desc {
          font-size: 0.88rem;
          line-height: 1.5;
          color: rgba(255, 255, 255, 0.85);
          margin: 0 0 18px 0;
        }

        .auth-perks-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .auth-perk-item {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(8px);
          padding: 8px 14px;
          border-radius: 12px;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.9);
        }

        .auth-perk-icon {
          background: #FF6A00;
          color: #FFFFFF;
          width: 24px;
          height: 24px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .auth-trust-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.78rem;
          color: rgba(255, 255, 255, 0.9);
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 6px 14px;
          border-radius: 100px;
        }

        .auth-trust-stars {
          color: #FFB800;
          letter-spacing: 1px;
        }

        /* --- Right Pane (Compact & Fitted) --- */
        .auth-right-pane {
          flex: 1;
          height: 100vh;
          max-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 16px 24px;
          background: #FAF7F2;
          overflow-y: auto;
          box-sizing: border-box;
        }

        .auth-mobile-header {
          display: none;
          width: 100%;
          max-width: 440px;
          margin-bottom: 12px;
        }

        .auth-mobile-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #4A5D54;
          font-size: 0.82rem;
          font-weight: 700;
          text-decoration: none;
        }

        .auth-card-container {
          width: 100%;
          max-width: 440px;
          background: #FFFFFF;
          border-radius: 20px;
          padding: clamp(20px, 3vh, 28px) clamp(20px, 3vw, 28px);
          box-shadow: 0 12px 36px rgba(18, 36, 30, 0.06);
          border: 1px solid rgba(18, 36, 30, 0.08);
          box-sizing: border-box;
          margin: auto 0;
        }

        .auth-logo-box {
          text-align: center;
          margin-bottom: 12px;
        }

        .auth-logo-img {
          height: 40px;
          width: auto;
          object-fit: contain;
        }

        .auth-tab-switch {
          display: flex;
          background: #F1EFE9;
          border-radius: 100px;
          padding: 3px;
          margin-bottom: 12px;
          gap: 3px;
        }

        .auth-tab-btn {
          flex: 1;
          border: none;
          background: transparent;
          color: #4A5D54;
          font-size: 0.82rem;
          font-weight: 700;
          padding: 7px 14px;
          border-radius: 100px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .auth-tab-btn.active {
          background: #12241E;
          color: #FFFFFF;
          box-shadow: 0 2px 8px rgba(18, 36, 30, 0.15);
        }

        .auth-header-text {
          margin-bottom: 12px;
          text-align: center;
        }

        .auth-header-text h2 {
          font-family: var(--font-display);
          font-size: 1.35rem;
          font-weight: 800;
          color: #12241E;
          margin: 0 0 3px 0;
          letter-spacing: -0.01em;
        }

        .auth-header-text p {
          font-size: 0.78rem;
          color: #64748B;
          margin: 0;
          line-height: 1.35;
        }

        .auth-error-banner {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #FEF2F2;
          color: #991B1B;
          border: 1px solid #FCA5A5;
          padding: 8px 12px;
          border-radius: 10px;
          font-size: 0.78rem;
          font-weight: 600;
          margin-bottom: 10px;
        }

        .auth-form-grid {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .auth-row-2col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .auth-field {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .auth-label {
          font-size: 0.74rem;
          font-weight: 700;
          color: #1E293B;
          letter-spacing: 0.02em;
        }

        .auth-label .req {
          color: #EF4444;
        }

        .auth-label-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .auth-forgot-btn {
          background: none;
          border: none;
          font-size: 0.74rem;
          font-weight: 700;
          color: #0B4736;
          cursor: pointer;
          padding: 0;
          transition: color 0.2s;
        }

        .auth-forgot-btn:hover {
          color: #FF6A00;
          text-decoration: underline;
        }

        .auth-input-box {
          position: relative;
          display: flex;
          align-items: center;
        }

        .auth-icon {
          position: absolute;
          left: 12px;
          color: #94A3B8;
          pointer-events: none;
        }

        .auth-input {
          width: 100%;
          height: 38px;
          background: #F8FAFC;
          border: 1.5px solid #E2E8F0;
          border-radius: 10px;
          padding: 0 12px 0 34px;
          font-size: 0.84rem;
          color: #12241E;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
          font-family: inherit;
        }

        .auth-input.pr-eye {
          padding-right: 32px;
        }

        .auth-input:focus {
          background: #FFFFFF;
          border-color: #0B4736;
          box-shadow: 0 0 0 3px rgba(11, 71, 54, 0.1);
        }

        .auth-phone-group {
          display: flex;
          align-items: center;
          height: 38px;
          background: #F8FAFC;
          border: 1.5px solid #E2E8F0;
          border-radius: 10px;
          transition: all 0.2s ease;
          overflow: hidden;
          box-sizing: border-box;
        }

        .auth-phone-group:focus-within {
          background: #FFFFFF;
          border-color: #0B4736;
          box-shadow: 0 0 0 3px rgba(11, 71, 54, 0.1);
        }

        .auth-phone-prefix {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 8px;
          height: 100%;
          background: #EEF2F6;
          border-right: 1.5px solid #E2E8F0;
          color: #334155;
          font-weight: 700;
          font-size: 0.78rem;
          letter-spacing: 0.02em;
          user-select: none;
          flex-shrink: 0;
          white-space: nowrap;
        }

        .auth-phone-input {
          flex: 1;
          min-width: 0;
          height: 100%;
          border: none;
          background: transparent;
          padding: 0 8px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #12241E;
          outline: none;
          font-family: inherit;
        }

        .auth-phone-input::placeholder {
          color: #94A3B8;
          font-weight: 400;
          font-size: 0.78rem;
        }

        .auth-eye {
          position: absolute;
          right: 10px;
          background: none;
          border: none;
          color: #94A3B8;
          cursor: pointer;
          padding: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }

        .auth-eye:hover {
          color: #12241E;
        }

        .auth-remember-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 1px;
        }

        .auth-check-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.78rem;
          color: #475569;
          cursor: pointer;
          user-select: none;
        }

        .auth-check-input {
          accent-color: #0B4736;
          width: 14px;
          height: 14px;
          cursor: pointer;
        }

        .auth-submit-action {
          width: 100%;
          height: 40px;
          background: linear-gradient(135deg, #FF6A00 0%, #E85D00 100%);
          color: #FFFFFF;
          border: none;
          border-radius: 100px;
          font-size: 0.88rem;
          font-weight: 800;
          letter-spacing: 0.02em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          box-shadow: 0 6px 16px rgba(255, 106, 0, 0.25);
          transition: all 0.2s ease;
          margin-top: 4px;
        }

        .auth-submit-action:hover:not(:disabled) {
          background: linear-gradient(135deg, #FF7B1A 0%, #F06500 100%);
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(255, 106, 0, 0.35);
        }

        .auth-submit-action:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spin-fast {
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          100% { transform: rotate(360deg); }
        }

        .auth-bottom-switch {
          text-align: center;
          margin-top: 10px;
          font-size: 0.78rem;
          color: #64748B;
        }

        .auth-bottom-switch p {
          margin: 0;
        }

        .auth-switch-link {
          background: none;
          border: none;
          color: #FF6A00;
          font-weight: 800;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
        }

        .auth-trust-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 0.7rem;
          color: #64748B;
          font-weight: 600;
          margin-top: 10px;
          padding-top: 8px;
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
          border-radius: 24px;
          padding: 28px 26px;
          max-width: 400px;
          width: 100%;
          box-shadow: 0 24px 50px rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(18, 36, 30, 0.08);
          position: relative;
        }

        .auth-modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          background: #F1EFE9;
          border: none;
          border-radius: 50%;
          width: 28px;
          height: 28px;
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
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: rgba(11, 71, 54, 0.1);
          color: #0B4736;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 10px;
        }

        .auth-modal-title {
          font-family: var(--font-display);
          font-size: 1.25rem;
          font-weight: 800;
          color: #12241E;
          margin: 0 0 4px 0;
        }

        .auth-modal-desc {
          font-size: 0.8rem;
          color: #4A5D54;
          margin: 0;
          line-height: 1.4;
        }

        .auth-modal-alert-error {
          background: #FEE2E2;
          color: #991B1B;
          padding: 8px 12px;
          border-radius: 10px;
          font-size: 0.78rem;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .auth-modal-alert-success {
          background: #DCFCE7;
          color: #166534;
          padding: 8px 12px;
          border-radius: 10px;
          font-size: 0.78rem;
          font-weight: 700;
          margin-bottom: 12px;
        }

        .auth-modal-back-btn {
          flex: 1;
          height: 38px;
          background: #F1EFE9;
          color: #12241E;
          border: 1px solid rgba(18, 36, 30, 0.15);
          border-radius: 100px;
          font-weight: 700;
          font-size: 0.82rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .auth-modal-back-btn:hover {
          background: #E5E2D9;
        }

        /* --- Mobile Responsive Media Queries --- */
        @media (max-width: 960px) {
          .auth-viewport {
            height: auto;
            max-height: none;
            overflow-y: auto;
            flex-direction: column;
          }
          .auth-left-pane {
            display: none;
          }
          .auth-right-pane {
            height: auto;
            max-height: none;
            min-height: 100vh;
            padding: 24px 16px;
          }
          .auth-mobile-header {
            display: block;
          }
          .auth-row-2col {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
