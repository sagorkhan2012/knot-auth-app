import React, { useState } from 'react';
import { getFirebaseConfig } from '../firebase/config';

const FirebaseConfigModal = ({ show, onClose }) => {
  const current = getFirebaseConfig();
  const [apiKey, setApiKey] = useState(current.apiKey || '');
  const [authDomain, setAuthDomain] = useState(current.authDomain || '');
  const [projectId, setProjectId] = useState(current.projectId || '');
  const [storageBucket, setStorageBucket] = useState(current.storageBucket || '');
  const [messagingSenderId, setMessagingSenderId] = useState(current.messagingSenderId || '');
  const [appId, setAppId] = useState(current.appId || '');
  const [rawSnippet, setRawSnippet] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [parseError, setParseError] = useState('');

  if (!show) return null;

  // Auto parser for pasting the entire Firebase Console config snippet
  const handleParseSnippet = () => {
    setParseError('');
    if (!rawSnippet.trim()) return;

    try {
      // Clean string to extract key-value pairs
      const extract = (key) => {
        const regex = new RegExp(`${key}["']?\\s*:\\s*["']([^"']+)["']`);
        const match = rawSnippet.match(regex);
        return match ? match[1] : '';
      };

      const parsedApiKey = extract('apiKey');
      const parsedAuthDomain = extract('authDomain');
      const parsedProjectId = extract('projectId');
      const parsedStorageBucket = extract('storageBucket');
      const parsedMessagingSenderId = extract('messagingSenderId');
      const parsedAppId = extract('appId');

      if (parsedApiKey && parsedProjectId) {
        setApiKey(parsedApiKey);
        setAuthDomain(parsedAuthDomain);
        setProjectId(parsedProjectId);
        setStorageBucket(parsedStorageBucket);
        setMessagingSenderId(parsedMessagingSenderId);
        setAppId(parsedAppId);
        setRawSnippet('');
      } else {
        setParseError('Could not automatically parse the snippet. Please ensure it contains apiKey and projectId, or fill the fields below manually.');
      }
    } catch (e) {
      setParseError('Error parsing snippet. Please fill the fields below manually.');
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!apiKey || !projectId) {
      alert('Please provide at least the Firebase API Key and Project ID.');
      return;
    }

    const config = {
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim(),
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim(),
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim()
    };

    localStorage.setItem('knot_firebase_custom_config', JSON.stringify(config));
    setSaveSuccess(true);
    setTimeout(() => {
      onClose();
      window.location.reload();
    }, 800);
  };

  const handleClear = () => {
    localStorage.removeItem('knot_firebase_custom_config');
    window.location.reload();
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(9, 38, 24, 0.75)', backdropFilter: 'blur(5px)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-2xl" style={{ borderRadius: '16px' }}>
          {/* Header */}
          <div className="modal-header border-bottom px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-fire text-danger fs-4"></i>
              <div>
                <h5 className="modal-title font-serif fw-bold mb-0" style={{ color: 'var(--knot-forest-main)' }}>
                  Connect Your Real Firebase Project
                </h5>
                <span className="text-muted small">
                  Paste your Firebase Console keys to send real emails to your Gmail inbox
                </span>
              </div>
            </div>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
          </div>

          <form onSubmit={handleSave}>
            <div className="modal-body p-4" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
              {saveSuccess && (
                <div className="alert alert-success d-flex align-items-center py-2 px-3 mb-3 small shadow-sm">
                  <i className="bi bi-check-circle-fill fs-5 me-2"></i>
                  <div>Firebase configuration saved! Connecting live Firebase servers...</div>
                </div>
              )}

              {/* Quick Paste Snippet Area */}
              <div className="bg-light p-3 rounded-3 border mb-4">
                <label className="knot-label mb-1">
                  ⚡ Quick Paste (From Firebase Console &gt; Project Settings &gt; Web App)
                </label>
                <p className="text-muted small mb-2">
                  Paste the entire <code>const firebaseConfig = &#123; ... &#125;;</code> code snippet here and click <strong>Auto-Fill</strong>:
                </p>
                <div className="d-flex gap-2">
                  <textarea
                    className="form-control form-control-sm font-mono"
                    rows="2"
                    placeholder='apiKey: "AIzaSy...", projectId: "my-app-123", ...'
                    value={rawSnippet}
                    onChange={(e) => setRawSnippet(e.target.value)}
                  ></textarea>
                  <button
                    type="button"
                    className="btn btn-sm btn-dark fw-semibold px-3 align-self-start"
                    style={{ backgroundColor: 'var(--knot-forest-main)' }}
                    onClick={handleParseSnippet}
                  >
                    Auto-Fill
                  </button>
                </div>
                {parseError && <div className="text-danger small mt-1">{parseError}</div>}
              </div>

              {/* Individual Form Fields */}
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="knot-label">
                    API Key <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="knot-form-control"
                    placeholder="AIzaSy..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="knot-label">
                    Project ID <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="knot-form-control"
                    placeholder="knot-project-123"
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="knot-label">Auth Domain</label>
                  <input
                    type="text"
                    className="knot-form-control"
                    placeholder="knot-project-123.firebaseapp.com"
                    value={authDomain}
                    onChange={(e) => setAuthDomain(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="knot-label">App ID</label>
                  <input
                    type="text"
                    className="knot-form-control"
                    placeholder="1:123456789:web:abcdef"
                    value={appId}
                    onChange={(e) => setAppId(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="knot-label">Storage Bucket (Optional)</label>
                  <input
                    type="text"
                    className="knot-form-control"
                    placeholder="knot-project-123.appspot.com"
                    value={storageBucket}
                    onChange={(e) => setStorageBucket(e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="knot-label">Messaging Sender ID (Optional)</label>
                  <input
                    type="text"
                    className="knot-form-control"
                    placeholder="123456789012"
                    value={messagingSenderId}
                    onChange={(e) => setMessagingSenderId(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer border-top px-4 py-3 d-flex justify-content-between" style={{ backgroundColor: '#fcfbf8' }}>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={handleClear}
              >
                Clear Configuration
              </button>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary px-3"
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-sm text-white px-4 fw-bold shadow-sm"
                  style={{ backgroundColor: 'var(--knot-forest-main)', borderRadius: '6px' }}
                >
                  Save & Connect Live Firebase
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FirebaseConfigModal;
