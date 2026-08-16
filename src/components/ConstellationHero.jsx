import React from 'react';

const ConstellationHero = () => {
  return (
    <div className="col-lg-6 col-md-12 knot-hero-pane">
      {/* Constellation Thread SVG graphic matching image */}
      <svg
        className="knot-constellation-svg"
        viewBox="0 0 600 800"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e2c07a" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#e2c07a" stopOpacity="0" />
          </radialGradient>
          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer connecting threads */}
        <path
          d="M 120 220 L 320 260 L 400 320 L 480 440 L 440 600 L 340 720 L 430 740"
          stroke="#e2c07a"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          opacity="0.45"
          className="dash-thread"
        />

        <path
          d="M 120 220 L 90 320 L 220 400 L 400 320 L 440 600 L 340 720"
          stroke="#e2c07a"
          strokeWidth="1.2"
          opacity="0.35"
        />

        <path
          d="M 320 260 L 480 440"
          stroke="#e2c07a"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.3"
        />

        {/* Glowing Constellation Nodes */}
        {/* Top left node */}
        <circle cx="120" cy="220" r="12" fill="url(#nodeGlow)" />
        <circle cx="120" cy="220" r="4" fill="#e2c07a" className="pulse-node" />

        {/* Center top node */}
        <circle cx="320" cy="260" r="10" fill="url(#nodeGlow)" />
        <circle cx="320" cy="260" r="3.5" fill="#fef7e6" />

        {/* Right top node */}
        <circle cx="400" cy="320" r="14" fill="url(#nodeGlow)" />
        <circle cx="400" cy="320" r="4.5" fill="#e2c07a" className="pulse-node" />

        {/* Mid right node */}
        <circle cx="480" cy="440" r="10" fill="url(#nodeGlow)" />
        <circle cx="480" cy="440" r="3.5" fill="#fef7e6" />

        {/* Mid left node */}
        <circle cx="90" cy="320" r="10" fill="url(#nodeGlow)" />
        <circle cx="90" cy="320" r="3" fill="#e2c07a" />

        {/* Center node */}
        <circle cx="220" cy="400" r="12" fill="url(#nodeGlow)" />
        <circle cx="220" cy="400" r="4" fill="#fef7e6" />

        {/* Lower right node */}
        <circle cx="440" cy="600" r="14" fill="url(#nodeGlow)" />
        <circle cx="440" cy="600" r="4" fill="#e2c07a" className="pulse-node" />

        {/* Bottom node */}
        <circle cx="340" cy="720" r="12" fill="url(#nodeGlow)" />
        <circle cx="340" cy="720" r="3.5" fill="#fef7e6" />

        {/* Tail dotted line */}
        <line
          x1="340"
          y1="720"
          x2="430"
          y2="740"
          stroke="#e2c07a"
          strokeWidth="1.5"
          strokeDasharray="2 3"
          opacity="0.6"
        />
        <circle cx="430" cy="740" r="3" fill="#e2c07a" />
      </svg>

      {/* Hero Header / Brand */}
      <div className="knot-hero-content">
        <div className="knot-brand">
          <span className="knot-brand-dot"></span>
          <span>KNOT</span>
        </div>

        {/* Big Editorial Headline */}
        <h1 className="knot-hero-headline">
          Every good idea started as <span className="highlight-word">one</span> conversation.
        </h1>

        {/* Paragraph Description */}
        <p className="knot-hero-desc">
          Knot keeps the people you work with, learn from, and build alongside in one place — no
          noise, just the thread.
        </p>
      </div>

      {/* Bottom Live Stats */}
      <div className="knot-hero-stats">
        <div className="stat-item">
          <span className="stat-num">42K+</span>
          <span className="stat-label">active threads today</span>
        </div>

        <div className="stat-item">
          <span className="stat-num">128</span>
          <span className="stat-label">countries connected</span>
        </div>
      </div>
    </div>
  );
};

export default ConstellationHero;
