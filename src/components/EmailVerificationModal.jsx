import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';

const EmailVerificationModal = ({ show, onClose }) => {
  const { currentUser, sendVerificationEmail, verifyEmailDirectly } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(0);

  if (!show) return null;

  const handleSendVerification = async () => {
    try {
      setError('');
      setLoading(true);
      const newCode = await sendVerificationEmail();
      setMessage(`Verification email sent to ${currentUser?.email}! (Code: ${newCode})`);
      setCountdown(30);
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError('Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    setError('');

    // In demo/firebase mode, verify code
    if (currentUser?.verificationCode && code.trim() !== currentUser.verificationCode) {
      setError('Incorrect verification code. Please check your Sent Mails inbox.');
      return;
    }

    verifyEmailDirectly();
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {}

    setMessage('Email successfully verified! Full access unlocked.');
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const handleInstantVerify = () => {
    verifyEmailDirectly();
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {}
    setMessage('Email marked as verified!');
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(9, 38, 24, 0.7)', backdropFilter: 'blur(5px)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
          <div className="modal-header border-bottom px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-shield-check text-success fs-5"></i>
              <h5 className="modal-title font-serif fw-bold mb-0" style={{ color: 'var(--knot-forest-main)' }}>
                Verify Your Email Address
              </h5>
            </div>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
          </div>

          <div className="modal-body p-4">
            <p className="text-secondary small mb-3">
              We sent a verification link & 6-digit confirmation code to{' '}
              <strong>{currentUser?.email}</strong>. Check your <strong>Live Mailbox</strong> (bottom right) to see the email content.
            </p>

            {message && (
              <div className="alert alert-success d-flex align-items-center py-2 px-3 mb-3 small shadow-sm">
                <i className="bi bi-patch-check-fill fs-5 me-2"></i>
                <div>{message}</div>
              </div>
            )}

            {error && (
              <div className="alert alert-danger d-flex align-items-center py-2 px-3 mb-3 small shadow-sm">
                <i className="bi bi-exclamation-triangle-fill fs-5 me-2"></i>
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleVerifyCode}>
              <div className="mb-3">
                <label className="knot-label">ENTER 6-DIGIT EMAIL CODE</label>
                <input
                  type="text"
                  maxLength="6"
                  className="form-control text-center font-mono fw-bold fs-4 py-2"
                  style={{
                    letterSpacing: '0.3em',
                    backgroundColor: '#faf9f5',
                    border: '2px solid var(--knot-forest-main)',
                    borderRadius: '8px'
                  }}
                  placeholder="------"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  autoFocus
                />
                {currentUser?.verificationCode && (
                  <div className="small text-muted text-center mt-1">
                    Expected code: <code className="fw-bold text-success">{currentUser.verificationCode}</code>
                  </div>
                )}
              </div>

              <div className="d-grid gap-2">
                <button
                  type="submit"
                  className="knot-btn-primary"
                  disabled={loading || code.length < 4}
                >
                  Verify Email Code
                </button>

                <div className="d-flex justify-content-between align-items-center mt-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-muted p-0 text-decoration-none"
                    onClick={handleSendVerification}
                    disabled={loading || countdown > 0}
                  >
                    <i className="bi bi-arrow-clockwise me-1"></i>
                    {countdown > 0 ? `Resend email in ${countdown}s` : 'Resend Verification Email'}
                  </button>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success py-1 px-2"
                    style={{ fontSize: '0.76rem' }}
                    onClick={handleInstantVerify}
                  >
                    1-Click Auto Verify
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationModal;
