import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchCanteenMenu,
  fetchOrders,
  toggleMenuItemAvailability,
  updateOrderStatus
} from '../api.js';
import { ORDER_FLOW, StatusBadge } from './StatusStepper.jsx';

const DEMO_STAFF_PIN = '1234';

function getNextStatus(currentStatus) {
  const idx = ORDER_FLOW.indexOf(currentStatus);
  if (idx === -1 || idx >= ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[idx + 1];
}

function getActionLabel(nextStatus) {
  switch (nextStatus) {
    case 'Preparing':
      return 'Start Preparing';
    case 'Ready for Pickup':
      return 'Mark Ready for Pickup';
    case 'Collected':
      return 'Mark Collected';
    default:
      return nextStatus;
  }
}

export default function StaffDashboard({ canteens, onResetDemo, resettingDemo }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedCanteenId, setSelectedCanteenId] = useState(
    canteens[0]?.id || 'suto'
  );
  const [pinInput, setPinInput] = useState(DEMO_STAFF_PIN);
  const [loginError, setLoginError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [showMenuManager, setShowMenuManager] = useState(false);
  const [canteenMenu, setCanteenMenu] = useState([]);

  useEffect(() => {
    if (canteens.length > 0 && !canteens.some((c) => c.id === selectedCanteenId)) {
      setSelectedCanteenId(canteens[0].id);
    }
  }, [canteens, selectedCanteenId]);

  const loadStaffOrders = useCallback(
    async (showLoader = false) => {
      if (!isLoggedIn || !selectedCanteenId) return;
      if (showLoader) setLoadingOrders(true);
      try {
        const data = await fetchOrders({
          canteenId: selectedCanteenId,
          status: statusFilter
        });
        setOrders(data.orders || []);
        setDashboardError('');
      } catch (err) {
        setDashboardError(err.message);
      } finally {
        if (showLoader) setLoadingOrders(false);
      }
    },
    [isLoggedIn, selectedCanteenId, statusFilter]
  );

  const loadCanteenMenu = useCallback(async () => {
    if (!isLoggedIn || !selectedCanteenId || !showMenuManager) return;
    try {
      const data = await fetchCanteenMenu(selectedCanteenId);
      setCanteenMenu(data.items || []);
    } catch {
      // ignore
    }
  }, [isLoggedIn, selectedCanteenId, showMenuManager]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    loadStaffOrders(true);
    const interval = setInterval(() => {
      loadStaffOrders(false);
    }, 3000);
    return () => clearInterval(interval);
  }, [isLoggedIn, loadStaffOrders]);

  useEffect(() => {
    loadCanteenMenu();
  }, [loadCanteenMenu]);

  function handleDemoLogin(e) {
    e.preventDefault();
    if (pinInput.trim() !== DEMO_STAFF_PIN) {
      setLoginError(`Invalid demo PIN. Use ${DEMO_STAFF_PIN} for classroom demo.`);
      return;
    }
    setLoginError('');
    setIsLoggedIn(true);
  }

  async function handleStatusChange(orderId, newStatus) {
    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      await loadStaffOrders(false);
    } catch (err) {
      setDashboardError(err.message);
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function handleToggleItem(item) {
    try {
      const data = await toggleMenuItemAvailability(item.id, !item.available);
      setCanteenMenu((prev) =>
        prev.map((m) => (m.id === item.id ? data.item : m))
      );
    } catch (err) {
      setDashboardError(err.message);
    }
  }

  async function handleResetClick() {
    await onResetDemo();
    await loadStaffOrders(true);
    await loadCanteenMenu();
  }

  const activeCanteen = canteens.find((c) => c.id === selectedCanteenId);

  if (!isLoggedIn) {
    return (
      <div className="card staff-login-card">
        <div style={{ marginBottom: 12 }}>
          <span className="demo-badge">Classroom Demo Mode</span>
        </div>
        <h2 style={{ margin: '0 0 6px', fontSize: '1.25rem' }}>
          Canteen Staff Login
        </h2>
        <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Select your canteen counter to manage incoming student pre-orders.
          Demo PIN is pre-filled as <strong>1234</strong>.
        </p>

        {loginError && <div className="alert alert-error">{loginError}</div>}

        <form onSubmit={handleDemoLogin}>
          <div className="form-group">
            <label className="form-label" htmlFor="staff-canteen">
              Select Canteen
            </label>
            <select
              id="staff-canteen"
              className="form-select"
              value={selectedCanteenId}
              onChange={(e) => setSelectedCanteenId(e.target.value)}
            >
              {canteens.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.location})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="staff-pin">
              Demo Staff PIN
            </label>
            <input
              id="staff-pin"
              type="password"
              className="form-input"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Enter Staff Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 className="section-title">
              Staff Dashboard · {activeCanteen?.name || selectedCanteenId}
            </h2>
            <span className="demo-badge">Demo Mode · Auto-syncing</span>
          </div>
          <p className="section-subtitle">
            Showing orders for {activeCanteen?.name} only. New student orders appear automatically.
          </p>
        </div>

        <div className="staff-actions">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowMenuManager((v) => !v)}
          >
            {showMenuManager ? 'Hide Menu Availability' : 'Manage Menu Availability'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleResetClick}
            disabled={resettingDemo}
          >
            {resettingDemo ? 'Resetting...' : 'Reset Demo Data'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setIsLoggedIn(false)}
          >
            Switch Staff Login
          </button>
        </div>
      </div>

      {/* Canteen switcher for quick demo across all 3 canteens */}
      <div className="canteen-tabs" role="tablist" aria-label="Staff canteen selector">
        {canteens.map((canteen) => (
          <button
            key={canteen.id}
            type="button"
            className={`canteen-tab ${canteen.id === selectedCanteenId ? 'active' : ''}`}
            onClick={() => setSelectedCanteenId(canteen.id)}
          >
            <div className="canteen-tab-name">{canteen.name} Counter</div>
            <div className="canteen-tab-loc">{canteen.location}</div>
          </button>
        ))}
      </div>

      {showMenuManager && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>
            {activeCanteen?.name} Menu Availability
          </h3>
          <p className="section-subtitle">
            Mark items Sold Out or Available in real time.
          </p>
          <div className="menu-manage-grid">
            {canteenMenu.map((item) => (
              <div key={item.id} className="menu-manage-row">
                <div>
                  <strong>{item.name}</strong> · ₹{item.price}
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${item.available ? '' : 'btn-primary'}`}
                  onClick={() => handleToggleItem(item)}
                >
                  {item.available ? 'Mark Sold Out' : 'Mark Available'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All Orders
          </button>
          {ORDER_FLOW.map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={() => loadStaffOrders(true)}
        >
          Refresh Queue
        </button>
      </div>

      {dashboardError && <div className="alert alert-error">{dashboardError}</div>}

      {loadingOrders ? (
        <div className="card">Loading canteen orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          No orders in {activeCanteen?.name} for the selected status filter.
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map((order) => {
            const nextStatus = getNextStatus(order.status);
            const isUpdating = updatingOrderId === order.id;

            return (
              <article key={order.id} className="order-card">
                <div className="order-card-head">
                  <div>
                    <div>
                      <span className="order-num">{order.order_number}</span>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="order-meta-line">
                      Student: <strong>{order.student_name}</strong> ({order.student_id})
                      {' · '}Pickup Time: <strong>{order.pickup_time}</strong>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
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

                <div className="order-card-foot">
                  <div className="staff-actions">
                    <label
                      htmlFor={`status-${order.id}`}
                      style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}
                    >
                      Status:
                    </label>
                    <select
                      id={`status-${order.id}`}
                      className="form-select"
                      style={{ width: 'auto', padding: '5px 10px', fontSize: '0.85rem' }}
                      value={order.status}
                      disabled={isUpdating}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    >
                      {ORDER_FLOW.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {nextStatus && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={isUpdating}
                      onClick={() => handleStatusChange(order.id, nextStatus)}
                    >
                      {isUpdating ? 'Updating...' : getActionLabel(nextStatus)}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
