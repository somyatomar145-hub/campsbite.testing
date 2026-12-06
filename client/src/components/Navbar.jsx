import React, { useState } from 'react';

export default function Navbar({ activePage, onNavigate, cartCount }) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate('home')}
        >
          {!logoFailed ? (
            <img
              src="/lnct-logo.png"
              alt="LNCT Bhopal"
              className="brand-lnct-logo"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <span className="brand-lnct-fallback">LNCT Bhopal</span>
          )}
          <span className="brand-divider" aria-hidden="true" />
          <span>
            <span className="brand-name">CampusBite</span>
            <span className="brand-sub">LNCT Bhopal · Canteen Pre-Order</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-btn ${activePage === 'home' ? 'active' : ''}`}
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={`nav-btn ${activePage === 'menu' ? 'active' : ''}`}
            onClick={() => onNavigate('menu')}
          >
            Menu
            {cartCount > 0 && <span className="nav-pill">{cartCount}</span>}
          </button>
          <button
            type="button"
            className={`nav-btn ${activePage === 'orders' ? 'active' : ''}`}
            onClick={() => onNavigate('orders')}
          >
            My Orders
          </button>
          <button
            type="button"
            className={`nav-btn ${activePage === 'staff' ? 'active' : ''}`}
            onClick={() => onNavigate('staff')}
          >
            Staff Dashboard
          </button>
        </nav>
      </div>
    </header>
  );
}
