import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';

const PhoneOtpModal = ({ show, onClose }) => {
  const { sendPhoneOtp, verifyPhoneOtp, authError, setAuthError } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Enter Phone, 2: Enter OTP
  const [countryCode, setCountryCode] = useState('+880');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);

  if (!show) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!phoneNumber || phoneNumber.length < 6) {
      setAuthError('Please enter a valid mobile phone number.');
      return;
    }

    const fullPhone = `${countryCode}${phoneNumber.replace(/\s+/g, '')}`;
    try {
      setLoading(true);
      const otp = await sendPhoneOtp(fullPhone);
      setGeneratedOtp(otp);
      setStep(2);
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
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!otpCode || otpCode.length < 4) {
      setAuthError('Please enter the 6-digit verification code.');
      return;
    }

    try {
      setLoading(true);
      await verifyPhoneOtp(otpCode);
      try {
        confetti({
          particleCount: 60,
          spread: 50,
          origin: { y: 0.6 }
        });
      } catch (e) {}

      setTimeout(() => {
        onClose();
        navigate('/dashboard');
      }, 400);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFillOtp = () => {
    if (generatedOtp) {
      setOtpCode(generatedOtp);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(9, 38, 24, 0.7)', backdropFilter: 'blur(5px)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
          {/* Header */}
          <div className="modal-header border-bottom px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-phone-vibrate-fill text-success fs-5"></i>
              <h5 className="modal-title font-serif fw-bold mb-0" style={{ color: 'var(--knot-forest-main)' }}>
                {step === 1 ? 'Sign in with Phone Number' : 'Enter Verification OTP'}
              </h5>
            </div>
            <button
              type="button"
              className="btn-close"
              onClick={() => {
                setStep(1);
                setAuthError('');
                onClose();
              }}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body p-4">
            {authError && (
              <div className="alert alert-danger d-flex align-items-center py-2 px-3 mb-3 small" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2 fs-6"></i>
                <div>{authError}</div>
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleSendOtp}>
                <p className="text-secondary small mb-3">
                  Enter your mobile phone number. We will send a 6-digit one-time passcode (OTP) via SMS to verify your account.
                </p>

                <div className="mb-3">
                  <label className="knot-label">MOBILE PHONE NUMBER</label>
                  <div className="input-group">
                    <select
                      className="form-select border"
                      style={{ maxWidth: '100px', backgroundColor: '#f9f8f4' }}
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                    >
                      <option value="+880">🇧🇩 +880</option>
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+91">🇮🇳 +91</option>
                      <option value="+971">🇦🇪 +971</option>
                    </select>
                    <input
                      type="tel"
                      className="knot-form-control"
                      placeholder="1712345678"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <div className="d-grid mt-4">
                  <button
                    type="submit"
                    className="knot-btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Sending SMS Code...
                      </>
                    ) : (
                      'Send 6-Digit OTP Code'
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <p className="text-secondary small mb-2">
                  We sent a 6-digit verification code to <strong>{countryCode} {phoneNumber}</strong>.
                </p>

                {/* Instant Exam helper banner */}
                <div className="alert alert-warning py-2 px-3 small d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <i className="bi bi-bell-fill me-1"></i>
                    Code: <strong className="font-mono">{generatedOtp}</strong> (also in Sent SMS inbox)
                  </div>
                  <button
                    type="button"
                    className="btn btn-xs btn-dark py-0 px-2 fw-semibold"
                    style={{ fontSize: '0.72rem' }}
                    onClick={handleAutoFillOtp}
                  >
                    Auto-Fill
                  </button>
                </div>

                <div className="mb-3 text-center">
                  <label className="knot-label mb-2">ENTER 6-DIGIT CODE</label>
                  <input
                    type="text"
                    maxLength="6"
                    className="form-control text-center font-mono fw-bold fs-4 py-2"
                    style={{
                      letterSpacing: '0.4em',
                      backgroundColor: '#faf9f5',
                      border: '2px solid var(--knot-forest-main)',
                      borderRadius: '8px'
                    }}
                    placeholder="------"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <button
                    type="button"
                    className="btn btn-link text-muted p-0 small text-decoration-none"
                    onClick={() => setStep(1)}
                  >
                    <i className="bi bi-arrow-left me-1"></i>Change Number
                  </button>

                  <span className="small text-muted">
                    {countdown > 0 ? (
                      `Resend in ${countdown}s`
                    ) : (
                      <button
                        type="button"
                        className="btn btn-link p-0 small"
                        onClick={handleSendOtp}
                      >
                        Resend Code
                      </button>
                    )}
                  </span>
                </div>

                <div className="d-grid mt-3">
                  <button
                    type="submit"
                    className="knot-btn-primary"
                    disabled={loading || otpCode.length < 4}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Verifying OTP...
                      </>
                    ) : (
                      'Verify & Continue to Knot'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhoneOtpModal;
