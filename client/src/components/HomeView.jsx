import React from 'react';

export default function HomeView({ canteens, onSelectCanteen, onOrderNow }) {
  return (
    <div>
      <section className="hero">
        <span className="hero-badge">LNCT College, Bhopal · Student Canteen Pre-Order</span>
        <h1>CampusBite</h1>
        <p className="hero-tagline">
          Skip the queue. Pick up your food. Order ahead from SUTO, Main Canteen, or
          Nescafe before your lunch break and collect directly at the counter.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={onOrderNow}>
            Order Now
          </button>
        </div>
      </section>

      <section>
        <div className="section-header">
          <div>
            <h2 className="section-title">Choose a Campus Canteen</h2>
            <p className="section-subtitle">
              Each canteen has its own live menu and pickup counter.
            </p>
          </div>
        </div>

        <div className="grid-3">
          {canteens.map((canteen) => (
            <div key={canteen.id} className="canteen-card">
              <div>
                <h3>{canteen.name}</h3>
                <p className="canteen-meta">
                  {canteen.location} · {canteen.timing}
                </p>
                <p className="canteen-desc">{canteen.description}</p>
              </div>
              <div className="canteen-footer">
                <span>{canteen.available_items ?? canteen.total_items} items available</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onSelectCanteen(canteen.id)}
                >
                  View Menu
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="steps-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">How Pre-Ordering Works</h2>
          </div>
        </div>

        <div className="grid-3">
          <div className="step-card">
            <span className="step-num">Step 1</span>
            <h4>Select Canteen &amp; Items</h4>
            <p>Browse real-time availability at SUTO, Main Canteen, or Nescafe.</p>
          </div>
          <div className="step-card">
            <span className="step-num">Step 2</span>
            <h4>Pick Your Break Time</h4>
            <p>Choose your pickup slot and enter your Student ID — no lengthy signup.</p>
          </div>
          <div className="step-card">
            <span className="step-num">Step 3</span>
            <h4>Collect Without Waiting</h4>
            <p>Track status from Placed to Ready for Pickup and grab your order.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
