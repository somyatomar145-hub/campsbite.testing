import React, { useCallback, useEffect, useState } from 'react';
import { fetchOrders } from '../api.js';
import StatusStepper, { StatusBadge } from './StatusStepper.jsx';

export default function MyOrdersView({ canteens, defaultStudentId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [canteenFilter, setCanteenFilter] = useState('all');
  const [studentIdFilter, setStudentIdFilter] = useState('');

  const loadOrders = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const data = await fetchOrders({
        canteenId: canteenFilter,
        studentId: studentIdFilter
      });
      setOrders(data.orders || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [canteenFilter, studentIdFilter]);

  useEffect(() => {
    loadOrders(true);
    const interval = setInterval(() => {
      loadOrders(false);
    }, 4000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">My Orders</h2>
          <p className="section-subtitle">
            Track recent pre-orders and check when your food is ready for pickup.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => loadOrders(true)}
        >
          Refresh
        </button>
      </div>

      <div className="toolbar">
        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${canteenFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCanteenFilter('all')}
          >
            All Canteens
          </button>
          {canteens.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`filter-pill ${canteenFilter === c.id ? 'active' : ''}`}
              onClick={() => setCanteenFilter(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ width: 200 }}
            placeholder="Filter by Student ID..."
            value={studentIdFilter}
            onChange={(e) => setStudentIdFilter(e.target.value)}
          />
          {defaultStudentId && studentIdFilter !== defaultStudentId && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setStudentIdFilter(defaultStudentId)}
            >
              Only {defaultStudentId}
            </button>
          )}
          {studentIdFilter && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setStudentIdFilter('')}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          No orders match the current filter.
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map((order) => (
            <article key={order.id} className="order-card">
              <div className="order-card-head">
                <div>
                  <div>
                    <span className="order-num">{order.order_number}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="order-meta-line">
                    <strong>{order.canteen_name}</strong> · Pickup at{' '}
                    <strong>{order.pickup_time}</strong> · {order.student_name} (
                    {order.student_id})
                  </div>
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  ₹{order.total_amount}
                </div>
              </div>

              <ul className="order-items-list">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.item_name} × {item.quantity}
                    </span>
                    <span>₹{item.unit_price * item.quantity}</span>
                  </li>
                ))}
              </ul>

              <StatusStepper status={order.status} />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
