import React from 'react';
import CartPanel from './CartPanel.jsx';

export default function MenuView({
  canteens,
  selectedCanteenId,
  onSelectCanteen,
  menuItems,
  loadingMenu,
  menuError,
  cartsByCanteen,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  submittingOrder,
  orderError,
  defaultName,
  defaultStudentId
}) {
  const activeCanteen = canteens.find((c) => c.id === selectedCanteenId) || canteens[0];
  const activeCart = cartsByCanteen[selectedCanteenId] || [];

  function getQtyInCart(itemId) {
    const found = activeCart.find((i) => i.id === itemId);
    return found ? found.quantity : 0;
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Browse Canteen Menus</h2>
          <p className="section-subtitle">
            Select a canteen to view items and pre-order for pickup.
          </p>
        </div>
      </div>

      <div className="canteen-tabs" role="tablist" aria-label="Select canteen">
        {canteens.map((canteen) => {
          const count = (cartsByCanteen[canteen.id] || []).reduce(
            (sum, item) => sum + item.quantity,
            0
          );
          return (
            <button
              key={canteen.id}
              type="button"
              role="tab"
              aria-selected={canteen.id === selectedCanteenId}
              className={`canteen-tab ${canteen.id === selectedCanteenId ? 'active' : ''}`}
              onClick={() => onSelectCanteen(canteen.id)}
            >
              <div className="canteen-tab-name">
                <span>{canteen.name}</span>
                {count > 0 && <span className="nav-pill">{count}</span>}
              </div>
              <div className="canteen-tab-loc">
                {canteen.location} · {canteen.timing}
              </div>
            </button>
          );
        })}
      </div>

      <div className="menu-layout">
        <div>
          {menuError && <div className="alert alert-error">{menuError}</div>}

          {loadingMenu ? (
            <div className="card">Loading menu...</div>
          ) : menuItems.length === 0 ? (
            <div className="empty-state">No menu items found for this canteen.</div>
          ) : (
            <div className="menu-list">
              {menuItems.map((item) => {
                const qty = getQtyInCart(item.id);
                return (
                  <div
                    key={item.id}
                    className={`menu-item ${!item.available ? 'sold-out' : ''}`}
                  >
                    <div className="menu-item-info">
                      <div className="menu-item-top">
                        <span className="menu-item-name">{item.name}</span>
                        <span className="category-tag">{item.category}</span>
                      </div>
                      <div className="menu-item-meta">
                        <span className="price-text">₹{item.price}</span>
                        <span
                          className={`avail-badge ${
                            item.available ? 'in-stock' : 'out-stock'
                          }`}
                        >
                          {item.available ? 'Available' : 'Sold Out'}
                        </span>
                      </div>
                    </div>

                    <div>
                      {!item.available ? (
                        <button type="button" className="btn btn-sm" disabled>
                          Unavailable
                        </button>
                      ) : qty === 0 ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onAddToCart(selectedCanteenId, item)}
                        >
                          Add
                        </button>
                      ) : (
                        <div className="qty-control">
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() =>
                              onUpdateQty(selectedCanteenId, item.id, qty - 1)
                            }
                          >
                            −
                          </button>
                          <span className="qty-value">{qty}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() =>
                              onUpdateQty(selectedCanteenId, item.id, qty + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <CartPanel
          canteen={activeCanteen}
          cartItems={activeCart}
          onUpdateQty={(itemId, nextQty) =>
            onUpdateQty(selectedCanteenId, itemId, nextQty)
          }
          onRemoveItem={(itemId) => onRemoveItem(selectedCanteenId, itemId)}
          onPlaceOrder={onPlaceOrder}
          submitting={submittingOrder}
          error={orderError}
          defaultName={defaultName}
          defaultStudentId={defaultStudentId}
        />
      </div>
    </div>
  );
}
