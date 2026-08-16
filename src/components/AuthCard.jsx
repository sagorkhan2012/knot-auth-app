import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import TermsModal from './TermsModal';
import ForgotPasswordModal from './ForgotPasswordModal';
import FirebaseConfigModal from './FirebaseConfigModal';

const AuthCard = () => {
  const navigate = useNavigate();
  const { signup, login, loginWithGoogle, authError, setAuthError, isFirebaseConfigured } = useAuth();

  // Tab State: 'signin' | 'join'
  const [activeTab, setActiveTab] = useState('join');

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  // Modals state
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsType, setTermsType] = useState('terms');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);

  const triggerSuccessCelebration = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#0e3422', '#e2c07a', '#1f6443', '#ffffff']
      });
    } catch (e) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setAuthError('');

    if (!isFirebaseConfigured) {
      setShowConfigModal(true);
      return;
    }

    if (!email || !email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (!password || password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (activeTab === 'join') {
      if (!fullName.trim()) {
        setLocalError('Please enter your full name.');
        return;
      }
      if (!agreeTerms) {
        setLocalError('You must agree to the Terms and Privacy Policy.');
        return;
      }
    }

    try {
      setLoading(true);
      if (activeTab === 'join') {
        await signup(fullName, email, password);
      } else {
        await login(email, password);
      }

      triggerSuccessCelebration();
      setTimeout(() => {
        navigate('/dashboard');
      }, 400);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalError('');
    setAuthError('');

    if (!isFirebaseConfigured) {
      setShowConfigModal(true);
      return;
    }

    try {
      setLoading(true);
      await loginWithGoogle();
      triggerSuccessCelebration();
      setTimeout(() => {
        navigate('/dashboard');
      }, 400);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = () => {
    setLocalError('Apple Sign-In requires Apple Developer Team keys. Please use Email/Password or Google Auth for Firebase testing.');
  };

  return (
    <div className="col-lg-6 col-md-12 knot-form-pane">
      {/* Top right Firebase connection button */}
      <div
        className="position-absolute top-0 end-0 p-3 d-flex align-items-center gap-2"
        style={{ zIndex: 10 }}
      >
        <button
          type="button"
          className="btn btn-sm btn-light border py-1 px-3 text-dark fw-semibold shadow-sm d-flex align-items-center gap-1"
          style={{ fontSize: '0.8rem', borderRadius: '6px' }}
          onClick={() => setShowConfigModal(true)}
          title="Firebase API Configuration"
        >
          <i className="bi bi-fire text-danger"></i>
          <span>Firebase Setup</span>
        </button>
      </div>

      <div className="knot-form-card">
        {/* Tab Switcher: SIGN IN / JOIN KNOT */}
        <div className="knot-tabs">
          <button
            type="button"
            className={`knot-tab-btn ${activeTab === 'signin' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('signin');
              setLocalError('');
              setAuthError('');
            }}
          >
            SIGN IN
          </button>
          <button
            type="button"
            className={`knot-tab-btn ${activeTab === 'join' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('join');
              setLocalError('');
              setAuthError('');
            }}
          >
            JOIN KNOT
          </button>
        </div>

        {/* Dynamic Titles */}
        <h2 className="knot-form-title">
          {activeTab === 'join' ? 'Start your thread' : 'Welcome back'}
        </h2>
        <p className="knot-form-subtitle">
          {activeTab === 'join'
            ? 'Takes under a minute. No spam, ever.'
            : 'Enter your credentials to continue your threads.'}
        </p>

        {/* Missing Firebase Config Prompt */}
        {!isFirebaseConfigured && (
          <div
            className="alert alert-warning py-2 px-3 mb-3 small d-flex align-items-center justify-content-between"
            role="alert"
            style={{ borderRadius: '8px' }}
          >
            <div>
              <i className="bi bi-info-circle-fill me-1"></i>
              <strong>Firebase keys required:</strong> Connect your project to send real emails.
            </div>
            <button
              type="button"
              className="btn btn-xs btn-dark py-0 px-2 fw-semibold"
              onClick={() => setShowConfigModal(true)}
            >
              Setup
            </button>
          </div>
        )}

        {/* Error Alerts */}
        {(localError || authError) && (
          <div
            className="alert alert-danger d-flex align-items-center py-2 px-3 mb-3 small"
            role="alert"
            style={{ borderRadius: '8px' }}
          >
            <i className="bi bi-exclamation-triangle-fill me-2 fs-6"></i>
            <div>{localError || authError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Full Name Field (Only in Join Tab) */}
          {activeTab === 'join' && (
            <div className="knot-input-group">
              <label className="knot-label">FULL NAME</label>
              <input
                type="text"
                className="knot-form-control"
                placeholder="Amara Chen"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                disabled={loading}
              />
            </div>
          )}

          {/* Email Field */}
          <div className="knot-input-group">
            <label className="knot-label">EMAIL</label>
            <input
              type="email"
              className="knot-form-control"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              disabled={loading}
            />
          </div>

          {/* Password Field */}
          <div className="knot-input-group mb-1">
            <div className="d-flex justify-content-between align-items-center">
              <label className="knot-label mb-0">PASSWORD</label>
              {activeTab === 'signin' && (
                <button
                  type="button"
                  className="btn btn-link p-0 text-muted"
                  style={{ fontSize: '0.75rem', textDecoration: 'none' }}
                  onClick={() => setShowForgotModal(true)}
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="position-relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                className="knot-form-control pe-5"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={activeTab === 'join' ? 'new-password' : 'current-password'}
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
              </button>
            </div>
            <div className="knot-field-hint">
              Use 8+ characters with a mix of letters and numbers
            </div>
          </div>

          {/* Terms Checkbox (Only in Join Tab) */}
          {activeTab === 'join' && (
            <div className="knot-checkbox-wrapper">
              <input
                type="checkbox"
                id="termsCheck"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                disabled={loading}
              />
              <label htmlFor="termsCheck" className="m-0">
                I agree to the{' '}
                <span
                  className="knot-link"
                  onClick={(e) => {
                    e.preventDefault();
                    setTermsType('terms');
                    setShowTermsModal(true);
                  }}
                >
                  Terms
                </span>{' '}
                and{' '}
                <span
                  className="knot-link"
                  onClick={(e) => {
                    e.preventDefault();
                    setTermsType('privacy');
                    setShowTermsModal(true);
                  }}
                >
                  Privacy Policy
                </span>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="knot-btn-primary mt-3"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Connecting to Firebase...</span>
              </>
            ) : activeTab === 'join' ? (
              'Create account'
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="knot-divider">
          <span>OR CONTINUE WITH</span>
        </div>

        {/* Social Buttons */}
        <div className="knot-social-grid">
          <button
            type="button"
            className="knot-btn-social"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            className="knot-btn-social"
            onClick={handleAppleSignIn}
            disabled={loading}
          >
            <i className="bi bi-apple fs-6"></i>
            <span>Apple</span>
          </button>
        </div>

        {/* Switch Mode Footer */}
        <div className="knot-card-footer">
          {activeTab === 'join' ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signin');
                  setLocalError('');
                  setAuthError('');
                }}
              >
                Sign In
              </button>
            </span>
          ) : (
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('join');
                  setLocalError('');
                  setAuthError('');
                }}
              >
                Join Knot
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Modals */}
      <TermsModal
        show={showTermsModal}
        type={termsType}
        onClose={() => setShowTermsModal(false)}
      />

      <ForgotPasswordModal
        show={showForgotModal}
        initialEmail={email}
        onClose={() => setShowForgotModal(false)}
      />

      <FirebaseConfigModal
        show={showConfigModal}
        onClose={() => setShowConfigModal(false)}
      />
    </div>
  );
};

export default AuthCard;
