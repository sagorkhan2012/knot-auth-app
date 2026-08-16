import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import FirebaseConfigModal from '../components/FirebaseConfigModal';

const INITIAL_THREADS = [
  {
    id: 1,
    author: 'Amara Chen',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=140&q=80',
    time: '12m ago',
    channel: '#design-systems',
    tag: 'Design',
    title: 'Building high-contrast editorial typography systems for modern SaaS',
    content: 'When designing interfaces like Knot, pairing classic high-contrast serif headlines (like Fraunces) with geometric body sans-serif creates an immediate sense of craftsmanship and focus.',
    likes: 42,
    hasLiked: false,
    comments: [
      { id: 101, author: 'David K.', text: 'The typography in Knot feels so distinct and refreshing compared to generic dashboard templates!', time: '8m ago' }
    ]
  },
  {
    id: 2,
    author: 'Tariq Rahman',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=140&q=80',
    time: '1h ago',
    channel: '#engineering',
    tag: 'Firebase & Security',
    title: 'How Firebase Email Verification works under the hood',
    content: 'Firebase sends an oobCode (out-of-band action token) inside an encrypted URL to the users mailbox. Once the recipient clicks the Google link, Firebase backend server sets emailVerified to true, which our app detects using auth.currentUser.reload().',
    likes: 89,
    hasLiked: true,
    comments: [
      { id: 102, author: 'Sophia V.', text: 'Super clear explanation. The user token reload mechanism is essential for real-time verification status.', time: '35m ago' }
    ]
  },
  {
    id: 3,
    author: 'Elena Rostova',
    authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=140&q=80',
    time: '3h ago',
    channel: '#product-ideas',
    tag: 'Architecture',
    title: 'Knot Community milestone: Scaling conversations with zero clutter',
    content: 'Over 42,000 active discussion threads have been connected across 128 countries today. Every good idea started as one single conversation.',
    likes: 134,
    hasLiked: false,
    comments: []
  }
];

const DashboardPage = () => {
  const {
    currentUser,
    logout,
    checkEmailVerified,
    sendVerificationEmailAgain,
    updateUserProfile,
    isFirebaseConfigured
  } = useAuth();
  const navigate = useNavigate();

  // Feed & Filter states
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [activeChannel, setActiveChannel] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // New thread form state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newChannel, setNewChannel] = useState('#general');
  const [newTag, setNewTag] = useState('Discussion');
  const [isPosting, setIsPosting] = useState(false);

  // Comment input state
  const [commentInputs, setCommentInputs] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

  // Verification & Profile states
  const [verifyingCheck, setVerifyingCheck] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState('');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState(currentUser?.displayName || '');
  const [copiedUid, setCopiedUid] = useState(false);

  // Periodically check email verification status if currently unverified
  useEffect(() => {
    if (currentUser && !currentUser.emailVerified) {
      const interval = setInterval(async () => {
        const isNowVerified = await checkEmailVerified();
        if (isNowVerified) {
          try {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch (e) {}
          setVerificationFeedback('Success! Your email was confirmed and verified in Firebase.');
          clearInterval(interval);
        }
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleManualCheckVerification = async () => {
    setVerifyingCheck(true);
    setVerificationFeedback('');
    try {
      const verified = await checkEmailVerified();
      if (verified) {
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {}
        setVerificationFeedback('Email Verified! Firebase backend confirmed your activation link.');
      } else {
        setVerificationFeedback('Email is not verified yet. Please check your Gmail/inbox and click the link sent by Firebase, then try again.');
      }
    } catch (e) {
      setVerificationFeedback('Could not check verification status. Please check your network connection.');
    } finally {
      setVerifyingCheck(false);
    }
  };

  const handleResendEmail = async () => {
    setResendingEmail(true);
    setVerificationFeedback('');
    try {
      await sendVerificationEmailAgain();
      setVerificationFeedback(`A new verification email has been dispatched by Firebase to ${currentUser?.email}. Please check your inbox and spam folder.`);
    } catch (err) {
      setVerificationFeedback(err.message || 'Failed to resend verification email.');
    } finally {
      setResendingEmail(false);
    }
  };

  const handlePostThread = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setIsPosting(true);
    setTimeout(() => {
      const created = {
        id: Date.now(),
        author: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Knot Member',
        authorAvatar:
          currentUser?.photoURL ||
          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
            currentUser?.displayName || currentUser?.email || 'User'
          )}&backgroundColor=0e3422`,
        time: 'Just now',
        channel: newChannel,
        tag: newTag,
        title: newTitle,
        content: newContent,
        likes: 0,
        hasLiked: false,
        comments: []
      };

      setThreads([created, ...threads]);
      setNewTitle('');
      setNewContent('');
      setIsPosting(false);
    }, 250);
  };

  const handleToggleLike = (id) => {
    setThreads(
      threads.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            likes: t.hasLiked ? t.likes - 1 : t.likes + 1,
            hasLiked: !t.hasLiked
          };
        }
        return t;
      })
    );
  };

  const handleAddComment = (threadId, e) => {
    e.preventDefault();
    const commentText = commentInputs[threadId];
    if (!commentText || !commentText.trim()) return;

    const newCommentObj = {
      id: Date.now(),
      author: currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Knot Member',
      text: commentText.trim(),
      time: 'Just now'
    };

    setThreads(
      threads.map((t) => {
        if (t.id === threadId) {
          return {
            ...t,
            comments: [...(t.comments || []), newCommentObj]
          };
        }
        return t;
      })
    );

    setCommentInputs({ ...commentInputs, [threadId]: '' });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return;
    try {
      await updateUserProfile(
        editName,
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(editName)}&backgroundColor=0e3422`
      );
      setShowProfileModal(false);
    } catch (err) {
      alert('Error updating profile: ' + err.message);
    }
  };

  const copyUid = () => {
    if (currentUser?.uid) {
      navigator.clipboard.writeText(currentUser.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    }
  };

  const isEmailVerified = currentUser?.emailVerified;
  const userDisplayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Knot Member';
  const userAvatar =
    currentUser?.photoURL ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userDisplayName)}&backgroundColor=0e3422`;

  const filteredThreads = threads.filter((t) => {
    const matchesChannel = activeChannel === 'all' || t.channel === activeChannel;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesChannel && matchesSearch;
  });

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: '#f6f4ed' }}>
      {/* Top Application Navbar */}
      <nav
        className="navbar navbar-expand-lg sticky-top border-bottom px-3 px-lg-4"
        style={{ backgroundColor: 'var(--knot-forest-main)', color: '#ffffff', zIndex: 100 }}
      >
        <div className="container-fluid p-0">
          <div className="d-flex align-items-center gap-3">
            <div className="d-flex align-items-center gap-2" style={{ cursor: 'pointer' }}>
              <span className="knot-brand-dot"></span>
              <span className="font-serif fw-bold fs-5 tracking-wide text-white">KNOT</span>
            </div>
            <span className="badge bg-white bg-opacity-15 text-light fw-normal d-none d-md-inline-block">
              Workspace Hub
            </span>
          </div>

          {/* Search Bar in Navbar */}
          <div className="d-none d-md-block mx-4 flex-grow-1" style={{ maxWidth: '420px' }}>
            <div className="position-relative">
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-white text-opacity-50"></i>
              <input
                type="text"
                className="form-control form-control-sm ps-5 bg-black bg-opacity-25 border-0 text-white placeholder-light"
                style={{ borderRadius: '20px', padding: '0.45rem 1rem 0.45rem 2.4rem' }}
                placeholder="Search threads, topics, authors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* User Menu & Actions */}
          <div className="d-flex align-items-center gap-2">
            {!isFirebaseConfigured && (
              <button
                type="button"
                className="btn btn-sm btn-warning fw-bold d-flex align-items-center gap-1 shadow-sm"
                style={{ fontSize: '0.78rem' }}
                onClick={() => setShowConfigModal(true)}
              >
                <i className="bi bi-key-fill"></i>
                <span>Connect Firebase</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-sm btn-outline-light d-flex align-items-center gap-1"
              style={{ fontSize: '0.8rem', borderRadius: '6px' }}
              onClick={() => setShowConfigModal(true)}
              title="Firebase API Configuration"
            >
              <i className="bi bi-gear-fill"></i>
              <span className="d-none d-lg-inline">Firebase Config</span>
            </button>

            <div className="d-flex align-items-center gap-2 ps-2 ms-2 border-start border-white border-opacity-25">
              <div
                className="d-flex align-items-center gap-2 cursor-pointer"
                onClick={() => setShowProfileModal(true)}
                style={{ cursor: 'pointer' }}
                title="View & Edit Profile"
              >
                <img
                  src={userAvatar}
                  alt="Avatar"
                  className="rounded-circle border border-2 border-warning"
                  style={{ width: '36px', height: '36px', objectFit: 'cover' }}
                />
                <div className="d-none d-md-block text-start">
                  <div className="text-white fw-semibold small lh-1">{userDisplayName}</div>
                  <span className="text-warning font-mono" style={{ fontSize: '0.7rem' }}>
                    {isEmailVerified ? '✓ Verified' : 'Unverified'}
                  </span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="btn btn-sm btn-danger ms-2 d-flex align-items-center gap-1 shadow-sm"
                style={{ fontSize: '0.8rem', borderRadius: '6px' }}
                title="Sign out"
              >
                <i className="bi bi-box-arrow-right"></i>
                <span className="d-none d-sm-inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Real Firebase Email Verification Banner */}
      {!isEmailVerified && (
        <div className="bg-warning bg-opacity-25 border-bottom border-warning py-3 px-3">
          <div className="container">
            <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
              <div className="d-flex align-items-start gap-3">
                <i className="bi bi-envelope-exclamation-fill text-warning fs-3 mt-1"></i>
                <div>
                  <h6 className="fw-bold mb-1 text-dark">
                    Firebase Email Verification Sent to: <code>{currentUser?.email}</code>
                  </h6>
                  <p className="text-secondary small mb-0" style={{ maxWidth: '750px' }}>
                    Google Firebase has sent an activation link to your email address. Open your inbox, click the verification link sent by Firebase, and then click <strong>"Check Verification Status"</strong> below.
                  </p>
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-dark fw-bold d-flex align-items-center gap-1 px-3 shadow-sm"
                  style={{ backgroundColor: 'var(--knot-forest-main)', borderRadius: '6px' }}
                  onClick={handleManualCheckVerification}
                  disabled={verifyingCheck}
                >
                  {verifyingCheck ? (
                    <>
                      <span className="spinner-border spinner-border-sm"></span>
                      <span>Verifying with Firebase...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-arrow-repeat"></i>
                      <span>Check Verification Status</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark fw-semibold"
                  style={{ borderRadius: '6px' }}
                  onClick={handleResendEmail}
                  disabled={resendingEmail}
                >
                  {resendingEmail ? 'Sending...' : 'Resend Email'}
                </button>

                <a
                  href="https://mail.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-light border text-danger fw-semibold d-flex align-items-center gap-1"
                  style={{ borderRadius: '6px' }}
                >
                  <i className="bi bi-google"></i>
                  <span>Open Gmail</span>
                </a>
              </div>
            </div>

            {verificationFeedback && (
              <div className="alert alert-info py-2 px-3 mt-3 mb-0 small d-flex align-items-center gap-2">
                <i className="bi bi-info-circle-fill fs-5"></i>
                <div>{verificationFeedback}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="container py-4 flex-grow-1">
        <div className="row g-4">
          {/* Left Sidebar: Channels & Navigation */}
          <div className="col-lg-3 col-md-4">
            {/* User Profile Card */}
            <div className="dashboard-card mb-4">
              <div className="text-center pb-3 border-bottom">
                <div className="position-relative d-inline-block mb-2">
                  <img
                    src={userAvatar}
                    alt={userDisplayName}
                    className="rounded-circle shadow-sm border border-2 border-success"
                    style={{ width: '76px', height: '76px', objectFit: 'cover' }}
                  />
                  {isEmailVerified ? (
                    <span
                      className="position-absolute bottom-0 end-0 badge rounded-pill bg-success border border-2 border-white"
                      title="Verified Email"
                    >
                      <i className="bi bi-check"></i>
                    </span>
                  ) : (
                    <span
                      className="position-absolute bottom-0 end-0 badge rounded-pill bg-warning text-dark border border-2 border-white"
                      title="Pending Email Verification"
                    >
                      <i className="bi bi-hourglass-split"></i>
                    </span>
                  )}
                </div>

                <h6 className="fw-bold mb-0 text-dark font-serif" style={{ fontSize: '1.05rem' }}>
                  {userDisplayName}
                </h6>
                <span className="text-muted small text-truncate d-block">{currentUser?.email}</span>
                <span
                  className={`badge mt-2 ${
                    isEmailVerified ? 'bg-success bg-opacity-15 text-success' : 'bg-warning bg-opacity-25 text-dark'
                  } fw-semibold px-2 py-1`}
                  style={{ fontSize: '0.74rem' }}
                >
                  {isEmailVerified ? '✓ Firebase Verified' : '⚠ Email Unverified'}
                </span>
              </div>

              <div className="pt-3">
                <div className="d-flex justify-content-between align-items-center mb-2 small">
                  <span className="text-muted">Firebase UID:</span>
                  <div className="d-flex align-items-center gap-1">
                    <code className="text-dark font-mono small">
                      {currentUser?.uid ? `${currentUser.uid.slice(0, 8)}...` : 'N/A'}
                    </code>
                    <button
                      className="btn btn-xs btn-link p-0 text-secondary"
                      onClick={copyUid}
                      title="Copy UID"
                    >
                      <i className={`bi ${copiedUid ? 'bi-check-lg text-success' : 'bi-clipboard'}`}></i>
                    </button>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2 small">
                  <span className="text-muted">Auth Provider:</span>
                  <span className="badge bg-dark bg-opacity-10 text-dark">
                    {currentUser?.providerData?.[0]?.providerId || 'password'}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark w-100 mt-2"
                  style={{ fontSize: '0.8rem' }}
                  onClick={() => setShowProfileModal(true)}
                >
                  <i className="bi bi-pencil-square me-1"></i>
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Channels & Filters */}
            <div className="dashboard-card">
              <h6 className="fw-bold font-serif text-uppercase small text-muted mb-3" style={{ letterSpacing: '0.1em' }}>
                Discussion Channels
              </h6>

              <div className="list-group list-group-flush">
                {[
                  { id: 'all', label: 'All Channels', icon: 'bi-grid-fill' },
                  { id: '#general', label: '# general', icon: 'bi-hash' },
                  { id: '#design-systems', label: '# design-systems', icon: 'bi-palette-fill' },
                  { id: '#engineering', label: '# engineering', icon: 'bi-code-slash' },
                  { id: '#product-ideas', label: '# product-ideas', icon: 'bi-lightbulb-fill' }
                ].map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`list-group-item list-group-item-action d-flex align-items-center gap-2 border-0 px-2 py-2 rounded-2 ${
                      activeChannel === ch.id
                        ? 'fw-bold text-white'
                        : 'text-secondary bg-transparent'
                    }`}
                    style={{
                      backgroundColor: activeChannel === ch.id ? 'var(--knot-forest-main)' : 'transparent',
                      fontSize: '0.88rem'
                    }}
                    onClick={() => setActiveChannel(ch.id)}
                  >
                    <i className={`bi ${ch.icon}`}></i>
                    <span>{ch.label}</span>
                  </button>
                ))}
              </div>

              {/* Knot Stats Widget */}
              <div className="mt-4 pt-3 border-top">
                <div className="d-flex justify-content-between text-muted small mb-1">
                  <span>Global Threads:</span>
                  <strong className="text-dark">42,891</strong>
                </div>
                <div className="d-flex justify-content-between text-muted small">
                  <span>Active Countries:</span>
                  <strong className="text-dark">128</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Center Column: Thread Creator & Feed */}
          <div className="col-lg-9 col-md-8">
            {/* Create New Thread Card */}
            <div className="dashboard-card mb-4 shadow-sm border-0">
              <div className="d-flex align-items-center gap-2 mb-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: '32px', height: '32px', backgroundColor: 'var(--knot-gold-light)' }}
                >
                  <i className="bi bi-pencil-fill text-warning fs-6"></i>
                </div>
                <div>
                  <h5 className="font-serif fw-bold mb-0" style={{ color: 'var(--knot-forest-main)' }}>
                    Start a New Thread
                  </h5>
                  <span className="text-muted small">Share an insight, question, or architectural pattern</span>
                </div>
              </div>

              <form onSubmit={handlePostThread}>
                <div className="mb-3">
                  <input
                    type="text"
                    className="knot-form-control mb-2 fw-semibold"
                    placeholder="Thread Title: What idea are you exploring?"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                  <textarea
                    className="knot-form-control"
                    rows="3"
                    placeholder="Provide details, background context, or code references..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    required
                  ></textarea>
                </div>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top">
                  <div className="d-flex align-items-center gap-3">
                    <div className="d-flex align-items-center gap-1">
                      <span className="small text-muted fw-semibold">Channel:</span>
                      <select
                        className="form-select form-select-sm border-0 bg-light"
                        style={{ width: 'auto', fontSize: '0.82rem' }}
                        value={newChannel}
                        onChange={(e) => setNewChannel(e.target.value)}
                      >
                        <option value="#general"># general</option>
                        <option value="#design-systems"># design-systems</option>
                        <option value="#engineering"># engineering</option>
                        <option value="#product-ideas"># product-ideas</option>
                      </select>
                    </div>

                    <div className="d-flex align-items-center gap-1">
                      <span className="small text-muted fw-semibold">Tag:</span>
                      <select
                        className="form-select form-select-sm border-0 bg-light"
                        style={{ width: 'auto', fontSize: '0.82rem' }}
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                      >
                        <option value="Discussion">Discussion</option>
                        <option value="Design">Design</option>
                        <option value="Architecture">Architecture</option>
                        <option value="Firebase & Security">Firebase & Security</option>
                        <option value="Feedback">Feedback</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-sm text-white px-4 fw-bold shadow-sm"
                    style={{ backgroundColor: 'var(--knot-forest-main)', borderRadius: '6px' }}
                    disabled={isPosting}
                  >
                    {isPosting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Publishing...
                      </>
                    ) : (
                      'Publish Thread'
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Feed Filter Header */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="font-serif fw-bold mb-0" style={{ color: 'var(--knot-forest-deep)' }}>
                {activeChannel === 'all' ? 'Community Threads' : activeChannel} ({filteredThreads.length})
              </h5>
              <span className="text-muted small">Real-time collaboration feed</span>
            </div>

            {/* Threads Feed */}
            <div className="d-flex flex-column gap-3">
              {filteredThreads.length === 0 ? (
                <div className="dashboard-card text-center py-5 text-muted">
                  <i className="bi bi-chat-square-dots fs-1 opacity-50 mb-2 d-block"></i>
                  <h6>No threads in this channel yet</h6>
                  <p className="small mb-0">Be the first to publish a conversation in {activeChannel}!</p>
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const commentsList = thread.comments || [];
                  const areCommentsExpanded = expandedComments[thread.id];

                  return (
                    <div key={thread.id} className="dashboard-card shadow-sm border-0">
                      {/* Author & Header */}
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={thread.authorAvatar}
                            alt={thread.author}
                            className="rounded-circle border"
                            style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                          />
                          <div>
                            <span className="fw-bold small d-block" style={{ color: 'var(--knot-forest-main)' }}>
                              {thread.author}
                            </span>
                            <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: '0.74rem' }}>
                              <span>{thread.time}</span>
                              <span>•</span>
                              <span className="text-success fw-semibold">{thread.channel}</span>
                            </div>
                          </div>
                        </div>
                        <span className="thread-tag">{thread.tag}</span>
                      </div>

                      {/* Content */}
                      <h5 className="fw-bold mb-2 text-dark font-serif" style={{ fontSize: '1.15rem' }}>
                        {thread.title}
                      </h5>
                      <p className="text-secondary small mb-3" style={{ lineHeight: '1.65', fontSize: '0.92rem' }}>
                        {thread.content}
                      </p>

                      {/* Thread Action Bar */}
                      <div className="d-flex align-items-center gap-2 pt-2 border-top">
                        <button
                          className={`btn btn-sm ${
                            thread.hasLiked
                              ? 'btn-success text-white'
                              : 'btn-light border text-muted'
                          } d-flex align-items-center gap-1`}
                          style={{ fontSize: '0.78rem', borderRadius: '6px' }}
                          onClick={() => handleToggleLike(thread.id)}
                        >
                          <i className={`bi ${thread.hasLiked ? 'bi-heart-fill' : 'bi-heart'}`}></i>
                          <span>{thread.likes} Likes</span>
                        </button>

                        <button
                          className={`btn btn-sm ${
                            areCommentsExpanded ? 'btn-dark text-white' : 'btn-light border text-muted'
                          } d-flex align-items-center gap-1`}
                          style={{ fontSize: '0.78rem', borderRadius: '6px' }}
                          onClick={() =>
                            setExpandedComments({
                              ...expandedComments,
                              [thread.id]: !areCommentsExpanded
                            })
                          }
                        >
                          <i className="bi bi-chat-dots-fill"></i>
                          <span>{commentsList.length} Comments</span>
                        </button>

                        <span className="text-muted small ms-auto" style={{ fontSize: '0.75rem' }}>
                          <i className="bi bi-shield-check text-success me-1"></i>
                          Encrypted Thread
                        </span>
                      </div>

                      {/* Comments Drawer / Section */}
                      {areCommentsExpanded && (
                        <div className="mt-3 pt-3 border-top bg-light p-3 rounded-3">
                          <h6 className="fw-bold small text-dark mb-2">Replies & Discussion</h6>

                          {commentsList.length === 0 ? (
                            <p className="text-muted small mb-2">No replies yet. Join the conversation!</p>
                          ) : (
                            <div className="d-flex flex-column gap-2 mb-3">
                              {commentsList.map((c) => (
                                <div key={c.id} className="p-2 bg-white rounded border small">
                                  <div className="d-flex justify-content-between text-muted mb-1" style={{ fontSize: '0.72rem' }}>
                                    <strong className="text-dark">{c.author}</strong>
                                    <span>{c.time}</span>
                                  </div>
                                  <div className="text-secondary">{c.text}</div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Post Comment Form */}
                          <form
                            onSubmit={(e) => handleAddComment(thread.id, e)}
                            className="d-flex gap-2"
                          >
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Write a constructive reply..."
                              value={commentInputs[thread.id] || ''}
                              onChange={(e) =>
                                setCommentInputs({
                                  ...commentInputs,
                                  [thread.id]: e.target.value
                                })
                              }
                              required
                            />
                            <button
                              type="submit"
                              className="btn btn-sm text-white px-3 fw-semibold"
                              style={{ backgroundColor: 'var(--knot-forest-main)', borderRadius: '6px' }}
                            >
                              Reply
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showProfileModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(9, 38, 24, 0.7)', backdropFilter: 'blur(4px)', zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
              <div className="modal-header border-bottom px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
                <h5 className="modal-title font-serif fw-bold" style={{ color: 'var(--knot-forest-main)' }}>
                  Edit Profile
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowProfileModal(false)}></button>
              </div>

              <form onSubmit={handleSaveProfile}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="knot-label">Display Name</label>
                    <input
                      type="text"
                      className="knot-form-control"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-2">
                    <label className="knot-label">Registered Email</label>
                    <input
                      type="email"
                      className="knot-form-control bg-light"
                      value={currentUser?.email || ''}
                      disabled
                    />
                    <div className="form-text small">
                      Email updates require Firebase Auth re-authentication.
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top px-4 py-3" style={{ backgroundColor: '#fcfbf8' }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setShowProfileModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-sm text-white px-4 fw-bold"
                    style={{ backgroundColor: 'var(--knot-forest-main)', borderRadius: '6px' }}
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Firebase Config Manager Modal */}
      <FirebaseConfigModal
        show={showConfigModal}
        onClose={() => setShowConfigModal(false)}
      />
    </div>
  );
};

export default DashboardPage;
