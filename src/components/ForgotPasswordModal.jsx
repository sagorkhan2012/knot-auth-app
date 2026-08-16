import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const ForgotPasswordModal = ({ show, onClose, initialEmail }) => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState(initialEmail || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!show) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your registered email address.');
      return;
    }

    try {
      setMessage('');
      setError('');
      setLoading(true);
      await resetPassword(email);
      setMessage('Password reset instructions have been sent to your email.');
    } catch (err) {
      setError(err.message || 'Failed to send password reset email. Please verify the address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(9, 38, 24, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
          <div className="modal-header border-bottom px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
            <h5 className="modal-title font-serif fw-bold" style={{ color: 'var(--knot-forest-main)' }}>
              Reset Password
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={() => {
                setMessage('');
                setError('');
                onClose();
              }}
              aria-label="Close"
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              <p className="text-muted small mb-3">
                Enter your email address below and we'll send you a link to reset your account password.
              </p>

              {message && (
                <div className="alert alert-success d-flex align-items-center small py-2" role="alert">
                  <i className="bi bi-check-circle-fill me-2 fs-5"></i>
                  <div>{message}</div>
                </div>
              )}

              {error && (
                <div className="alert alert-danger d-flex align-items-center small py-2" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                  <div>{error}</div>
                </div>
              )}

              <div className="knot-input-group mb-2">
                <label className="knot-label">Your Email</label>
                <input
                  type="email"
                  className="knot-form-control"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="modal-footer border-top px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary px-3"
                onClick={() => {
                  setMessage('');
                  setError('');
                  onClose();
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-sm text-white px-4 fw-semibold"
                style={{ backgroundColor: 'var(--knot-forest-main)', borderRadius: '6px' }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Sending...
                  </>
                ) : (
                  'Send Reset Link'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
