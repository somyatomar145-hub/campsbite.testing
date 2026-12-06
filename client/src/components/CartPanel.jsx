import React, { useState } from 'react';

const PICKUP_SLOTS = [
  '12:30 PM',
  '12:45 PM',
  '1:00 PM',
  '1:15 PM',
  '1:30 PM',
  '2:00 PM',
  '3:30 PM',
  '4:15 PM'
];

export default function CartPanel({
  canteen,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  submitting,
  error,
  defaultName,
  defaultStudentId
}) {
  const [studentName, setStudentName] = useState(defaultName || '');
  const [studentId, setStudentId] = useState(defaultStudentId || '');
  const [pickupTime, setPickupTime] = useState(PICKUP_SLOTS[2]);

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function handleSubmit(e) {
    e.preventDefault();
    onPlaceOrder({
      studentName,
      studentId,
      pickupTime
    });
  }

  return (
    <aside className="cart-panel" aria-label="Order cart and checkout">
      <h3>Your Cart</h3>
      <p className="cart-canteen-note">
        Ordering from <strong>{canteen ? canteen.name : 'Selected Canteen'}</strong>
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {cartItems.length === 0 ? (
        <div className="empty-state">
          Your cart is empty. Add items from the menu to place a pre-order.
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-row">
                <div>
                  <div className="cart-row-name">{item.name}</div>
                  <div className="cart-row-sub">
                    ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
                  </div>
                </div>
                <div className="cart-row-actions">
                  <div className="qty-control">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="remove-link"
                    onClick={() => onRemoveItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <span>Total Bill</span>
            <span>₹{totalAmount}</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="pickup-time">
                Preferred Pickup Time
              </label>
              <select
                id="pickup-time"
                className="form-select"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
              >
                {PICKUP_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-name">
                Your Name
              </label>
              <input
                id="student-name"
                type="text"
                className="form-input"
                placeholder="e.g. Rohan Sharma"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="student-id">
                LNCT Student ID / Roll No.
              </label>
              <input
                id="student-id"
                type="text"
                className="form-input"
                placeholder="e.g. LNCT23CS045"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting}
            >
              {submitting ? 'Placing Order...' : `Place Order · ₹${totalAmount}`}
            </button>
          </form>
        </>
      )}
    </aside>
  );
}
