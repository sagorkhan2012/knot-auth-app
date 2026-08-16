import React from 'react';

const TermsModal = ({ show, onClose, type }) => {
  if (!show) return null;

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(9, 38, 24, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
          <div className="modal-header border-bottom px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
            <h5 className="modal-title font-serif fw-bold" style={{ color: 'var(--knot-forest-main)' }}>
              {type === 'terms' ? 'Terms of Service' : 'Privacy Policy'} — Knot
            </h5>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
          </div>
          <div className="modal-body p-4 text-secondary" style={{ fontSize: '0.92rem', lineHeight: '1.6' }}>
            {type === 'terms' ? (
              <>
                <p className="fw-semibold text-dark mb-2">Welcome to Knot!</p>
                <p>
                  By creating an account or using Knot, you agree to connect, collaborate, and share ideas respectfully.
                </p>
                <h6 className="fw-bold text-dark mt-3">1. Community Guidelines</h6>
                <p>
                  Knot is built on focused, constructive threads. Harassment, spam, and unsolicited promotions are strictly prohibited.
                </p>
                <h6 className="fw-bold text-dark mt-3">2. Account Security</h6>
                <p>
                  You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.
                </p>
              </>
            ) : (
              <>
                <p className="fw-semibold text-dark mb-2">Privacy & Data Handling</p>
                <p>
                  Your privacy is paramount. Knot never sells your personal data, threads, or contact information to third parties.
                </p>
                <h6 className="fw-bold text-dark mt-3">1. Information We Collect</h6>
                <p>
                  We store your name, email, authentication identifiers securely using Firebase Authentication encryption standards.
                </p>
                <h6 className="fw-bold text-dark mt-3">2. Security Standards</h6>
                <p>
                  All authentication tokens are transmitted via TLS encryption and managed with strict access controls.
                </p>
              </>
            )}
          </div>
          <div className="modal-footer border-top px-4 py-2" style={{ backgroundColor: '#fcfbf8' }}>
            <button
              type="button"
              className="btn btn-sm btn-dark px-4"
              style={{ backgroundColor: 'var(--knot-forest-main)', borderRadius: '6px' }}
              onClick={onClose}
            >
              I Understand
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
