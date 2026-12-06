import React, { useEffect, useState } from 'react';
import { fetchOrderByIdOrNumber } from '../api.js';
import StatusStepper, { StatusBadge } from './StatusStepper.jsx';

export default function OrderConfirmation({
  initialOrder,
  onViewMyOrders,
  onOrderMore
}) {
  const [order, setOrder] = useState(initialOrder);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setOrder(initialOrder);
  }, [initialOrder]);

  useEffect(() => {
    if (!order?.order_number) return undefined;

    const timer = setInterval(async () => {
      try {
        const data = await fetchOrderByIdOrNumber(order.order_number);
        if (data.order) setOrder(data.order);
      } catch {
        // Ignore transient polling errors
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [order?.order_number]);

  async function handleManualRefresh() {
    if (!order?.order_number) return;
    setRefreshing(true);
    try {
      const data = await fetchOrderByIdOrNumber(order.order_number);
      if (data.order) setOrder(data.order);
    } finally {
      setRefreshing(false);
    }
  }

  if (!order) return null;

  return (
    <div className="card" style={{ maxWidth: 680, margin: '0 auto' }}>
      <div className="alert alert-info">
        Order placed successfully. Show your order number at the{' '}
        <strong>{order.canteen_name}</strong> counter at{' '}
        <strong>{order.pickup_time}</strong>.
      </div>

      <div className="order-card-head">
        <div>
          <div>
            <span className="order-num">Order {order.order_number}</span>
            <StatusBadge status={order.status} />
          </div>
          <div className="order-meta-line">
            {order.canteen_name} · Pickup: <strong>{order.pickup_time}</strong>
          </div>
          <div className="order-meta-line">
            Student: {order.student_name} ({order.student_id})
          </div>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={handleManualRefresh}
          disabled={refreshing}
        >
          {refreshing ? 'Refreshing...' : 'Refresh Status'}
        </button>
      </div>

      <StatusStepper status={order.status} />

      <h4 style={{ margin: '16px 0 8px', fontSize: '0.95rem' }}>Ordered Items</h4>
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

      <div className="order-card-foot">
        <strong>Total Amount: ₹{order.total_amount}</strong>
        <div className="staff-actions">
          <button type="button" className="btn btn-sm" onClick={onOrderMore}>
            Order More
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onViewMyOrders}
          >
            View My Orders
          </button>
        </div>
      </div>
    </div>
  );
}
