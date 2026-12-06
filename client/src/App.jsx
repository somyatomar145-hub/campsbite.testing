import React, { useCallback, useEffect, useState } from 'react';
import {
  createOrder,
  fetchCanteenMenu,
  fetchCanteens,
  resetDemoData
} from './api.js';
import Navbar from './components/Navbar.jsx';
import HomeView from './components/HomeView.jsx';
import MenuView from './components/MenuView.jsx';
import OrderConfirmation from './components/OrderConfirmation.jsx';
import MyOrdersView from './components/MyOrdersView.jsx';
import StaffDashboard from './components/StaffDashboard.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [canteens, setCanteens] = useState([]);
  const [selectedCanteenId, setSelectedCanteenId] = useState('suto');

  const [menuItems, setMenuItems] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [menuError, setMenuError] = useState('');

  // Keep independent carts per canteen so each canteen works independently
  const [cartsByCanteen, setCartsByCanteen] = useState({});
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [defaultName, setDefaultName] = useState(
    () => localStorage.getItem('cb_student_name') || ''
  );
  const [defaultStudentId, setDefaultStudentId] = useState(
    () => localStorage.getItem('cb_student_id') || ''
  );

  const [resettingDemo, setResettingDemo] = useState(false);
  const [demoBanner, setDemoBanner] = useState('');

  const loadCanteens = useCallback(async () => {
    try {
      const data = await fetchCanteens();
      const list = data.canteens || [];
      setCanteens(list);
      if (list.length > 0 && !list.some((c) => c.id === selectedCanteenId)) {
        setSelectedCanteenId(list[0].id);
      }
    } catch (err) {
      setMenuError(err.message);
    }
  }, [selectedCanteenId]);

  const loadMenuForCanteen = useCallback(async (canteenId) => {
    if (!canteenId) return;
    setLoadingMenu(true);
    setMenuError('');
    try {
      const data = await fetchCanteenMenu(canteenId);
      setMenuItems(data.items || []);
    } catch (err) {
      setMenuError(err.message);
    } finally {
      setLoadingMenu(false);
    }
  }, []);

  useEffect(() => {
    loadCanteens();
  }, [loadCanteens]);

  useEffect(() => {
    if (activePage === 'menu') {
      loadMenuForCanteen(selectedCanteenId);
    }
  }, [activePage, selectedCanteenId, loadMenuForCanteen]);

  function handleSelectCanteenFromHome(canteenId) {
    setSelectedCanteenId(canteenId);
    setOrderError('');
    setActivePage('menu');
  }

  function handleSelectCanteenTab(canteenId) {
    setSelectedCanteenId(canteenId);
    setOrderError('');
  }

  function handleAddToCart(canteenId, item) {
    setOrderError('');
    setCartsByCanteen((prev) => {
      const existingCart = prev[canteenId] || [];
      const found = existingCart.find((i) => i.id === item.id);
      const updatedCart = found
        ? existingCart.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [...existingCart, { ...item, quantity: 1 }];
      return { ...prev, [canteenId]: updatedCart };
    });
  }

  function handleUpdateQty(canteenId, itemId, nextQty) {
    setOrderError('');
    setCartsByCanteen((prev) => {
      const existingCart = prev[canteenId] || [];
      const updatedCart =
        nextQty <= 0
          ? existingCart.filter((i) => i.id !== itemId)
          : existingCart.map((i) =>
              i.id === itemId ? { ...i, quantity: Math.min(nextQty, 20) } : i
            );
      return { ...prev, [canteenId]: updatedCart };
    });
  }

  function handleRemoveItem(canteenId, itemId) {
    setOrderError('');
    setCartsByCanteen((prev) => {
      const existingCart = prev[canteenId] || [];
      return {
        ...prev,
        [canteenId]: existingCart.filter((i) => i.id !== itemId)
      };
    });
  }

  async function handlePlaceOrder({ studentName, studentId, pickupTime }) {
    const activeCart = cartsByCanteen[selectedCanteenId] || [];
    if (activeCart.length === 0) return;

    setSubmittingOrder(true);
    setOrderError('');

    try {
      const payload = {
        canteenId: selectedCanteenId,
        studentName,
        studentId,
        pickupTime,
        items: activeCart.map((item) => ({
          menuItemId: item.id,
          quantity: item.quantity
        }))
      };

      const data = await createOrder(payload);

      localStorage.setItem('cb_student_name', studentName.trim());
      localStorage.setItem('cb_student_id', studentId.trim().toUpperCase());
      setDefaultName(studentName.trim());
      setDefaultStudentId(studentId.trim().toUpperCase());

      // Clear cart only for the canteen ordered from
      setCartsByCanteen((prev) => ({ ...prev, [selectedCanteenId]: [] }));
      setConfirmedOrder(data.order);
      setActivePage('confirmation');
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handleResetDemo() {
    setResettingDemo(true);
    try {
      await resetDemoData();
      setCartsByCanteen({});
      setConfirmedOrder(null);
      await loadCanteens();
      if (activePage === 'menu') {
        await loadMenuForCanteen(selectedCanteenId);
      }
      setDemoBanner('Demo database reset to initial sample canteens and orders.');
      setTimeout(() => setDemoBanner(''), 4000);
    } catch (err) {
      setDemoBanner(err.message);
    } finally {
      setResettingDemo(false);
    }
  }

  const totalCartCount = Object.values(cartsByCanteen)
    .flat()
    .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app-shell">
      <Navbar
        activePage={activePage}
        onNavigate={(page) => {
          setOrderError('');
          setActivePage(page);
        }}
        cartCount={totalCartCount}
      />

      <main className="main-content">
        <div className="container">
          {demoBanner && <div className="alert alert-info">{demoBanner}</div>}

          {activePage === 'home' && (
            <HomeView
              canteens={canteens}
              onSelectCanteen={handleSelectCanteenFromHome}
              onOrderNow={() => setActivePage('menu')}
            />
          )}

          {activePage === 'menu' && (
            <MenuView
              canteens={canteens}
              selectedCanteenId={selectedCanteenId}
              onSelectCanteen={handleSelectCanteenTab}
              menuItems={menuItems}
              loadingMenu={loadingMenu}
              menuError={menuError}
              cartsByCanteen={cartsByCanteen}
              onAddToCart={handleAddToCart}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onPlaceOrder={handlePlaceOrder}
              submittingOrder={submittingOrder}
              orderError={orderError}
              defaultName={defaultName}
              defaultStudentId={defaultStudentId}
            />
          )}

          {activePage === 'confirmation' && (
            <OrderConfirmation
              initialOrder={confirmedOrder}
              onViewMyOrders={() => setActivePage('orders')}
              onOrderMore={() => setActivePage('menu')}
            />
          )}

          {activePage === 'orders' && (
            <MyOrdersView
              canteens={canteens}
              defaultStudentId={defaultStudentId}
            />
          )}

          {activePage === 'staff' && (
            <StaffDashboard
              canteens={canteens}
              onResetDemo={handleResetDemo}
              resettingDemo={resettingDemo}
            />
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>
            CampusBite · Mini Project for LNCT College, Bhopal (SUTO, Main Canteen &amp; Nescafe)
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleResetDemo}
            disabled={resettingDemo}
          >
            {resettingDemo ? 'Resetting Demo...' : 'Reset Demo Data'}
          </button>
        </div>
      </footer>
    </div>
  );
}
