import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { authService } from '../services/api';
import { compressImage } from '../utils/imageCompress';
import { InstagramLogo, GoogleIcon } from './Icons';
import ThreeHeroModel from './ThreeHeroModel';
import SeoHead from './common/SeoHead';

export const AuthPage = ({ initialMode = 'login' }) => {
  // viewMode: 'login' | 'register' | 'register_otp' | 'forgot_email' | 'forgot_otp'
  const [viewMode, setViewMode] = useState(initialMode === 'register' ? 'register' : 'login');

  const [formData, setFormData] = useState({
    username: '',
    name: '',
    email: '',
    password: '',
    profilePic: '',
  });

  // Registration Avatar States
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const avatarInputRef = useRef(null);
  const avatarPreviewRef = useRef('');
  const avatarUploadSeqRef = useRef(0);

  // OTP Verification States
  const [otpInput, setOtpInput] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [resendsLeft, setResendsLeft] = useState(3);

  // Forgot Password States
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();
  const { login, showToast } = useApp();

  // Cooldown countdown effect
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => {
        setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  // Revoke any active registration avatar preview URL on unmount
  useEffect(() => {
    return () => {
      if (avatarPreviewRef.current) {
        URL.revokeObjectURL(avatarPreviewRef.current);
        avatarPreviewRef.current = '';
      }
    };
  }, []);

  const clearAvatar = () => {
    avatarUploadSeqRef.current += 1;
    if (avatarPreviewRef.current) {
      URL.revokeObjectURL(avatarPreviewRef.current);
      avatarPreviewRef.current = '';
    }
    setAvatarPreview('');
    setAvatarUploading(false);
    setAvatarError('');
    setFormData((prev) => ({ ...prev, profilePic: '' }));
    if (avatarInputRef.current) {
      avatarInputRef.current.value = '';
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid image file.');
      return;
    }

    const seq = ++avatarUploadSeqRef.current;
    if (avatarPreviewRef.current) {
      URL.revokeObjectURL(avatarPreviewRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    avatarPreviewRef.current = previewUrl;
    setAvatarPreview(previewUrl);
    setAvatarError('');
    setAvatarUploading(true);
    setFormData((prev) => ({ ...prev, profilePic: '' }));

    try {
      const compressed = await compressImage(file, { maxSize: 400, quality: 0.82 });
      if (seq !== avatarUploadSeqRef.current) return;

      const uploadData = new FormData();
      uploadData.append('file', compressed);
      const res = await authService.uploadRegistrationAvatar(uploadData);
      if (seq !== avatarUploadSeqRef.current) return;

      const uploadedUrl = res.data?.profilePic || res.data?.url || '';
      if (!uploadedUrl) {
        throw new Error('Avatar upload returned no URL.');
      }
      setFormData((prev) => ({ ...prev, profilePic: uploadedUrl }));
    } catch (err) {
      if (seq !== avatarUploadSeqRef.current) return;
      console.error('Registration avatar upload failed:', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response?.data : null) ||
        'Failed to upload profile photo. Please try again.';
      if (avatarPreviewRef.current) {
        URL.revokeObjectURL(avatarPreviewRef.current);
        avatarPreviewRef.current = '';
      }
      setAvatarPreview('');
      setFormData((prev) => ({ ...prev, profilePic: '' }));
      setAvatarError(msg);
    } finally {
      if (seq === avatarUploadSeqRef.current) {
        setAvatarUploading(false);
      }
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) setError('');
    if (successMsg) setSuccessMsg('');
  };

  const switchMode = (mode) => {
    if (!(viewMode === 'register_otp' && mode === 'register')) {
      clearAvatar();
    }
    setViewMode(mode);
    setError('');
    setSuccessMsg('');
    setOtpInput('');
    setForgotOtp('');
  };

  // -------------------------------------------------------------
  // LOGIN SUBMIT
  // -------------------------------------------------------------
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await authService.login({
        username: formData.username,
        password: formData.password,
      });

      if (res.data && res.data.token) {
        login(res.data.token, {
          id: res.data.id,
          username: res.data.username,
          name: res.data.name,
          email: res.data.email,
          profilePic: res.data.profilePic || null,
        });
        showToast(`Welcome back, @${res.data.username}! 👋`);
        navigate('/');
      }
    } catch (err) {
      console.error(err);
      if (!err.response) {
        setError(
          'Cannot connect to Spring Boot backend (http://localhost:8080). Make sure the backend is running, or click a Quick Login sample user below.'
        );
      } else {
        const msg =
          err.response?.data?.message ||
          (typeof err.response?.data === 'string' ? err.response?.data : null) ||
          'Invalid credentials';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // REGISTRATION STEP 1: SEND EMAIL OTP
  // -------------------------------------------------------------
  const handleRegisterSendOtp = async (e) => {
    e.preventDefault();
    if (loading || avatarUploading) return;
    setLoading(true);
    setError('');

    try {
      const res = await authService.sendRegistrationOtp(formData);
      showToast(`Verification code sent to ${formData.email}! 📩`);
      setCooldown(res.data?.cooldownSeconds || 30);
      if (res.data?.resendCount !== undefined) {
        setResendsLeft(Math.max(0, 3 - res.data.resendCount));
      }
      setViewMode('register_otp');
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response?.data : null) ||
        'Failed to send verification code. Please check your details.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // REGISTRATION STEP 2: VERIFY OTP & SAVE TO DB
  // -------------------------------------------------------------
  const handleRegisterVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpInput || otpInput.trim().length !== 6) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.verifyRegistrationOtp({
        email: formData.email,
        otp: otpInput.trim(),
      });

      if (res.data && res.data.token) {
        clearAvatar();
        login(res.data.token, {
          id: res.data.id,
          username: res.data.username,
          name: res.data.name,
          email: res.data.email,
          profilePic: res.data.profilePic || null,
        });
        showToast(`Account verified & created! Welcome, @${res.data.username}! 🎉`);
        navigate('/');
      }
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response?.data : null) ||
        'Verification failed. Invalid OTP.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // RESEND REGISTRATION OTP
  const handleResendRegisterOtp = async () => {
    if (cooldown > 0 || resendsLeft <= 0 || loading) return;
    setLoading(true);
    setError('');

    try {
      const res = await authService.sendRegistrationOtp(formData);
      showToast('New verification code sent! 📩');
      setCooldown(res.data?.cooldownSeconds || 30);
      if (res.data?.resendCount !== undefined) {
        setResendsLeft(Math.max(0, 3 - res.data.resendCount));
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response?.data : null) ||
        'Could not resend OTP. Please try again later.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // FORGOT PASSWORD STEP 1: SEND RESET OTP
  // -------------------------------------------------------------
  const handleForgotSendOtp = async (e) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      setError('Please enter your email or username.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.sendForgotPasswordOtp({ email: forgotIdentifier.trim() });
      setForgotEmail(res.data?.email || forgotIdentifier.trim());
      showToast('Password reset code sent to your email! 📩');
      setCooldown(res.data?.cooldownSeconds || 30);
      if (res.data?.resendCount !== undefined) {
        setResendsLeft(Math.max(0, 3 - res.data.resendCount));
      }
      setViewMode('forgot_otp');
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response?.data : null) ||
        'No account found with this email or username.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // FORGOT PASSWORD STEP 2: RESET PASSWORD WITH OTP
  // -------------------------------------------------------------
  const handleForgotResetSubmit = async (e) => {
    e.preventDefault();
    if (!forgotOtp || forgotOtp.trim().length !== 6) {
      setError('Please enter the 6-digit reset code.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.resetPassword({
        email: forgotEmail || forgotIdentifier,
        otp: forgotOtp.trim(),
        newPassword,
      });

      showToast(res.data?.message || 'Password reset successfully! You can now log in. ✨');
      setSuccessMsg('Password reset successfully! Please log in with your new password.');
      setFormData((prev) => ({ ...prev, username: forgotIdentifier, password: '' }));
      setViewMode('login');
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response?.data : null) ||
        'Password reset failed. Please check the code.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // RESEND FORGOT PASSWORD OTP
  const handleResendForgotOtp = async () => {
    if (cooldown > 0 || resendsLeft <= 0 || loading) return;
    setLoading(true);
    setError('');

    try {
      const res = await authService.sendForgotPasswordOtp({ email: forgotEmail || forgotIdentifier });
      showToast('New reset code sent! 📩');
      setCooldown(res.data?.cooldownSeconds || 30);
      if (res.data?.resendCount !== undefined) {
        setResendsLeft(Math.max(0, 3 - res.data.resendCount));
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response?.data : null) ||
        'Could not resend code. Please try again later.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth2 Handler
  const handleGoogleOAuth2 = () => {
    showToast('Connecting to Google OAuth2...');
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
    const serverOrigin = apiBase.replace(/\/api\/?$/, '');
    window.location.href = `${serverOrigin}/oauth2/authorization/google`;
  };


  const isRegisterMode = viewMode === 'register' || viewMode === 'register_otp';
  const isForgotMode = viewMode === 'forgot_email' || viewMode === 'forgot_otp';
  const seoTitle = isRegisterMode
    ? 'Sign Up • Instagram'
    : isForgotMode
      ? 'Reset Password • Instagram'
      : 'Log In • Instagram';
  const seoDescription = isRegisterMode
    ? 'Create an Instagram account to share photos, stories, and connect with friends and creators.'
    : isForgotMode
      ? 'Reset your Instagram account password securely using email verification.'
      : 'Log in to Instagram to view your feed, stories, messages, and profile.';
  const seoCanonical = isRegisterMode ? '/register' : '/login';

  return (
    <div
      className="auth-page-wrapper"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        padding: '32px 16px',
      }}
    >
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonical={seoCanonical}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: seoTitle,
          description: seoDescription,
          url: `${window.location.origin}${seoCanonical}`,
        }}
      />
      <div
        style={{
          display: 'flex',
          maxWidth: '850px',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '40px',
        }}
      >
        {/* Left Side: Mock Showcase (hidden on small screens) */}
        <div
          className="d-none d-md-flex"
          style={{
            flex: '1 1 400px',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
          }}
        >
          <div
            className="auth-showcase-phone"
            style={{
              width: '320px',
              height: '520px',
              borderRadius: '36px',
              border: '10px solid #ffffff',
              overflow: 'hidden',
              boxShadow: 'var(--popover-shadow)',
              background: 'linear-gradient(155deg, #eff6ff 0%, #dbeafe 55%, #bfdbfe 100%)',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ThreeHeroModel width={230} height={260} />
            <div
              style={{
                position: 'absolute',
                bottom: '22px',
                left: '18px',
                right: '18px',
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(37, 99, 235, 0.18)',
                borderRadius: '18px',
                padding: '14px 16px',
                color: 'var(--text-primary)',
                fontSize: '13px',
                boxShadow: '0 8px 24px rgba(37, 99, 235, 0.12)',
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: '2px', color: 'var(--accent-blue)' }}>
               Girith's Instagram Clone
              </div>
              {/* <div style={{ color: 'var(--text-secondary)', fontSize: '11.5px' }}>
                Interactive 3D • Spring Boot • Redis OTP
              </div> */}
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form Container */}
        <div className="auth-form-container" style={{ width: '100%', maxWidth: '350px' }}>
          {/* Main Card */}
          <div
            className="auth-main-card"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              padding: '36px 40px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginBottom: '12px',
            }}
          >
            <div style={{ marginBottom: '24px' }}>
              <InstagramLogo height={32} color="var(--text-primary)" />
            </div>

            {/* Error Banner */}
            {error && (
              <div
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  backgroundColor: 'rgba(255, 48, 64, 0.1)',
                  border: '1px solid var(--like-red)',
                  borderRadius: '6px',
                  color: 'var(--like-red)',
                  fontSize: '12.5px',
                  marginBottom: '16px',
                  textAlign: 'center',
                  lineHeight: '1.4',
                }}
              >
                {error}
              </div>
            )}

            {/* Success Banner */}
            {successMsg && (
              <div
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  backgroundColor: 'rgba(39, 174, 96, 0.12)',
                  border: '1px solid #27ae60',
                  borderRadius: '6px',
                  color: '#27ae60',
                  fontSize: '12.5px',
                  marginBottom: '16px',
                  textAlign: 'center',
                  lineHeight: '1.4',
                }}
              >
                {successMsg}
              </div>
            )}

            {/* ========================================================= */}
            {/* 1. LOGIN VIEW                                             */}
            {/* ========================================================= */}
            {viewMode === 'login' && (
              <>
                <form
                  onSubmit={handleLoginSubmit}
                  style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  <input
                    type="text"
                    name="username"
                    placeholder="Phone number, username, or email"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />

                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />

                  <button
                    type="submit"
                    className="btn-primary-blue"
                    disabled={loading}
                    style={{
                      width: '100%',
                      marginTop: '8px',
                      padding: '8px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      opacity: loading ? 0.6 : 1,
                    }}
                  >
                    {loading ? 'Logging in...' : 'Log in'}
                  </button>
                </form>

                {/* OR Divider */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    margin: '18px 0',
                    gap: '16px',
                  }}
                >
                  <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-muted)' }}>OR</span>
                  <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
                </div>

                {/* OAuth2 Google Login Button */}
                <button
                  type="button"
                  onClick={handleGoogleOAuth2}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    backgroundColor: 'transparent',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <GoogleIcon size={18} />
                  <span>Log in with Google</span>
                </button>

                {/* Forgot Password Link */}
                <button
                  type="button"
                  onClick={() => {
                    setForgotIdentifier(formData.username || '');
                    switchMode('forgot_email');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '12px',
                    marginTop: '16px',
                    cursor: 'pointer',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-blue)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                >
                  Forgot password?
                </button>

              </>
            )}

            {/* ========================================================= */}
            {/* 2. REGISTER DETAILS VIEW                                  */}
            {/* ========================================================= */}
            {viewMode === 'register' && (
              <>
                <p
                  style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    textAlign: 'center',
                    marginBottom: '16px',
                    fontWeight: 600,
                  }}
                >
                  Sign up to see photos and videos from your friends.
                </p>

                <form
                  onSubmit={handleRegisterSendOtp}
                  style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  {/* Optional Registration Profile Photo */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '8px',
                    }}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      ref={avatarInputRef}
                      onChange={handleAvatarChange}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      aria-label={avatarPreview || formData.profilePic ? 'Change profile photo' : 'Add Profile Photo'}
                      style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '50%',
                        border: avatarPreview || formData.profilePic
                          ? '2px solid var(--accent-blue)'
                          : '1.5px dashed var(--border-color)',
                        backgroundColor: 'var(--bg-input)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        padding: 0,
                        position: 'relative',
                        opacity: avatarUploading ? 0.65 : 1,
                      }}
                    >
                      {avatarPreview || formData.profilePic ? (
                        <img
                          src={avatarPreview || formData.profilePic}
                          alt="Profile preview"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <i
                          className="bi bi-camera"
                          style={{ fontSize: '22px', color: 'var(--text-secondary)' }}
                        ></i>
                      )}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px' }}>
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        disabled={avatarUploading}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-blue)',
                          fontWeight: 600,
                          cursor: avatarUploading ? 'default' : 'pointer',
                          padding: 0,
                        }}
                      >
                        {avatarUploading
                          ? 'Uploading photo...'
                          : avatarPreview || formData.profilePic
                            ? 'Change'
                            : 'Add Profile Photo'}
                      </button>

                      {(avatarPreview || formData.profilePic) && (
                        <>
                          <span style={{ color: 'var(--border-color)' }}>•</span>
                          <button
                            type="button"
                            onClick={clearAvatar}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--like-red)',
                              fontWeight: 600,
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>

                    {avatarError && (
                      <span
                        role="alert"
                        style={{
                          fontSize: '11.5px',
                          color: 'var(--like-red)',
                          textAlign: 'center',
                          lineHeight: '1.3',
                        }}
                      >
                        {avatarError}
                      </span>
                    )}
                  </div>

                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />
                  <input
                    type="text"
                    name="username"
                    placeholder="Username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />
                  <input
                    type="password"
                    name="password"
                    placeholder="Password (min 6 characters)"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />

                  <button
                    type="submit"
                    className="btn-primary-blue"
                    disabled={loading || avatarUploading}
                    style={{
                      width: '100%',
                      marginTop: '8px',
                      padding: '8px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      opacity: loading || avatarUploading ? 0.6 : 1,
                    }}
                  >
                    {avatarUploading
                      ? 'Uploading photo...'
                      : loading
                        ? 'Sending OTP...'
                        : 'Next (Verify Email)'}
                  </button>
                </form>

                <p
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    textAlign: 'center',
                    marginTop: '16px',
                    lineHeight: '1.4',
                  }}
                >
                  By signing up, you agree to our Terms, Privacy Policy and Cookies Policy.
                </p>
              </>
            )}

            {/* ========================================================= */}
            {/* 3. REGISTER OTP VERIFICATION VIEW                         */}
            {/* ========================================================= */}
            {viewMode === 'register_otp' && (
              <div style={{ width: '100%', textAlign: 'center' }}>
                <div style={{ fontSize: '36px', marginBottom: '12px' }}>✉️</div>
                <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>Enter Confirmation Code</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px', lineHeight: '1.4' }}>
                  Enter the 6-digit confirmation code sent to <br />
                  <strong style={{ color: 'var(--text-primary)' }}>{formData.email}</strong>
                </p>

                <form onSubmit={handleRegisterVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="••••••"
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/[^0-9]/g, ''));
                      if (error) setError('');
                    }}
                    autoFocus
                    required
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontSize: '24px',
                      letterSpacing: '8px',
                      fontWeight: 700,
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      outline: 'none',
                    }}
                  />

                  <button
                    type="submit"
                    className="btn-primary-blue"
                    disabled={loading || otpInput.length !== 6}
                    style={{
                      width: '100%',
                      padding: '8px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      opacity: loading || otpInput.length !== 6 ? 0.6 : 1,
                    }}
                  >
                    {loading ? 'Verifying...' : 'Confirm & Create Account'}
                  </button>
                </form>

                {/* Resend OTP Section */}
                <div style={{ marginTop: '18px', fontSize: '12.5px' }}>
                  {cooldown > 0 ? (
                    <span style={{ color: 'var(--text-muted)' }}>
                      Resend code in <strong style={{ color: 'var(--accent-blue)' }}>{cooldown}s</strong>
                    </span>
                  ) : resendsLeft > 0 ? (
                    <button
                      type="button"
                      onClick={handleResendRegisterOtp}
                      disabled={loading}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--accent-blue)',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Resend code ({resendsLeft} left)
                    </button>
                  ) : (
                    <span style={{ color: 'var(--like-red)', fontSize: '12px' }}>
                      Maximum resends reached (try after 20 mins)
                    </span>
                  )}
                </div>

                {/* Edit info / Go back */}
                <div style={{ marginTop: '12px' }}>
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    Change email or username
                  </button>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* 4. FORGOT PASSWORD STEP 1: REQUEST OTP                     */}
            {/* ========================================================= */}
            {viewMode === 'forgot_email' && (
              <div style={{ width: '100%', textAlign: 'center' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    border: '2px solid var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                    fontSize: '28px',
                  }}
                >
                  <i className="bi bi-lock"></i>
                </div>

                <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px' }}>Trouble logging in?</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '18px', lineHeight: '1.4' }}>
                  Enter your email or username and we'll send you a 6-digit code to reset your password.
                </p>

                <form onSubmit={handleForgotSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder="Email or Username"
                    value={forgotIdentifier}
                    onChange={(e) => {
                      setForgotIdentifier(e.target.value);
                      if (error) setError('');
                    }}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />

                  <button
                    type="submit"
                    className="btn-primary-blue"
                    disabled={loading || !forgotIdentifier.trim()}
                    style={{
                      width: '100%',
                      padding: '8px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      opacity: loading || !forgotIdentifier.trim() ? 0.6 : 1,
                    }}
                  >
                    {loading ? 'Sending code...' : 'Send Login Code'}
                  </button>
                </form>

                {/* OR Divider */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    margin: '20px 0 16px',
                    gap: '16px',
                  }}
                >
                  <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-muted)' }}>OR</span>
                  <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
                </div>

                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-primary)',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Create new account
                </button>
              </div>
            )}

            {/* ========================================================= */}
            {/* 5. FORGOT PASSWORD STEP 2: ENTER OTP & NEW PASSWORD       */}
            {/* ========================================================= */}
            {viewMode === 'forgot_otp' && (
              <div style={{ width: '100%', textAlign: 'center' }}>
                <div style={{ fontSize: '36px', marginBottom: '10px' }}>🔑</div>
                <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '6px' }}>Reset Your Password</h4>
                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '18px', lineHeight: '1.4' }}>
                  Enter the 6-digit code sent to <br />
                  <strong style={{ color: 'var(--text-primary)' }}>{forgotEmail}</strong>
                </p>

                <form onSubmit={handleForgotResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="6-digit code"
                    value={forgotOtp}
                    onChange={(e) => {
                      setForgotOtp(e.target.value.replace(/[^0-9]/g, ''));
                      if (error) setError('');
                    }}
                    autoFocus
                    required
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontSize: '20px',
                      letterSpacing: '6px',
                      fontWeight: 700,
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '8px 12px',
                      color: 'var(--text-primary)',
                      outline: 'none',
                    }}
                  />

                  <input
                    type="password"
                    placeholder="New password (min 6 characters)"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError('');
                    }}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />

                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                    required
                    style={{
                      width: '100%',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '10px 12px',
                      color: 'var(--text-primary)',
                      fontSize: '12.5px',
                      outline: 'none',
                    }}
                  />

                  <button
                    type="submit"
                    className="btn-primary-blue"
                    disabled={loading || forgotOtp.length !== 6 || !newPassword}
                    style={{
                      width: '100%',
                      marginTop: '4px',
                      padding: '8px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      opacity: loading || forgotOtp.length !== 6 || !newPassword ? 0.6 : 1,
                    }}
                  >
                    {loading ? 'Resetting password...' : 'Reset Password'}
                  </button>
                </form>

                {/* Resend OTP Section */}
                <div style={{ marginTop: '16px', fontSize: '12.5px' }}>
                  {cooldown > 0 ? (
                    <span style={{ color: 'var(--text-muted)' }}>
                      Resend code in <strong style={{ color: 'var(--accent-blue)' }}>{cooldown}s</strong>
                    </span>
                  ) : resendsLeft > 0 ? (
                    <button
                      type="button"
                      onClick={handleResendForgotOtp}
                      disabled={loading}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--accent-blue)',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Resend code ({resendsLeft} left)
                    </button>
                  ) : (
                    <span style={{ color: 'var(--like-red)', fontSize: '12px' }}>
                      Maximum resends reached (try after 20 mins)
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Toggle Switch Card */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '18px 20px',
              textAlign: 'center',
              fontSize: '13.5px',
            }}
          >
            {viewMode === 'login' && (
              <span>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  style={{ color: 'var(--accent-blue)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Sign up
                </button>
              </span>
            )}

            {viewMode === 'register' && (
              <span>
                Have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  style={{ color: 'var(--accent-blue)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Log in
                </button>
              </span>
            )}

            {viewMode === 'register_otp' && (
              <span>
                Wrong email address?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  style={{ color: 'var(--accent-blue)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Back to edit
                </button>
              </span>
            )}

            {(viewMode === 'forgot_email' || viewMode === 'forgot_otp') && (
              <span>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  style={{ color: 'var(--text-primary)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Back to login
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
