import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import db, { ORDER_STATUSES, resetDemoData, seedDatabaseIfEmpty } from './db.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    }
  })
);
app.use(express.json());

seedDatabaseIfEmpty();

function attachItemsToOrders(orders) {
  if (orders.length === 0) return [];
  const orderIds = orders.map((o) => o.id);
  const placeholders = orderIds.map(() => '?').join(', ');
  const itemRows = db
    .prepare(
      `SELECT id, order_id, menu_item_id, item_name, unit_price, quantity
       FROM order_items
       WHERE order_id IN (${placeholders})
       ORDER BY id ASC`
    )
    .all(...orderIds);

  const itemsByOrder = new Map();
  for (const item of itemRows) {
    if (!itemsByOrder.has(item.order_id)) {
      itemsByOrder.set(item.order_id, []);
    }
    itemsByOrder.get(item.order_id).push(item);
  }

  return orders.map((order) => ({
    ...order,
    items: itemsByOrder.get(order.id) || []
  }));
}

function getOrderWithItemsById(orderId) {
  const order = db
    .prepare(
      `SELECT o.*, c.name AS canteen_name, c.location AS canteen_location
       FROM orders o
       JOIN canteens c ON c.id = o.canteen_id
       WHERE o.id = ?`
    )
    .get(orderId);

  if (!order) return null;
  return attachItemsToOrders([order])[0];
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'CampusBite API' });
});

// 1. Fetch all three canteens (with available item counts)
app.get('/api/canteens', (_req, res) => {
  const canteens = db
    .prepare(
      `SELECT c.id, c.name, c.location, c.description, c.timing,
              COUNT(m.id) AS total_items,
              SUM(CASE WHEN m.available = 1 THEN 1 ELSE 0 END) AS available_items
       FROM canteens c
       LEFT JOIN menu_items m ON m.canteen_id = c.id
       GROUP BY c.id
       ORDER BY CASE c.id
         WHEN 'suto' THEN 1
         WHEN 'main-canteen' THEN 2
         WHEN 'nescafe' THEN 3
         ELSE 4
       END`
    )
    .all();

  res.json({ canteens });
});

// 2. Fetch menu items for a selected canteen
app.get('/api/canteens/:canteenId/menu', (req, res) => {
  const { canteenId } = req.params;
  const canteen = db
    .prepare('SELECT id, name, location, description, timing FROM canteens WHERE id = ?')
    .get(canteenId);

  if (!canteen) {
    return res.status(404).json({ error: 'Selected canteen not found.' });
  }

  const items = db
    .prepare(
      `SELECT id, canteen_id, name, category, price, available
       FROM menu_items
       WHERE canteen_id = ?
       ORDER BY available DESC, id ASC`
    )
    .all(canteenId)
    .map((item) => ({
      ...item,
      available: Boolean(item.available)
    }));

  res.json({ canteen, items });
});

// Toggle menu item availability (staff helper)
app.patch('/api/menu/:itemId/availability', (req, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return res.status(400).json({ error: 'Invalid menu item ID.' });
  }

  const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(itemId);
  if (!existing) {
    return res.status(404).json({ error: 'Menu item not found.' });
  }

  const nextAvailable =
    typeof req.body?.available === 'boolean'
      ? req.body.available
        ? 1
        : 0
      : existing.available === 1
        ? 0
        : 1;

  db.prepare('UPDATE menu_items SET available = ? WHERE id = ?').run(nextAvailable, itemId);
  const updated = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(itemId);

  res.json({
    item: {
      ...updated,
      available: Boolean(updated.available)
    }
  });
});

// 3 & 4. Create a new order (validates canteen, items, availability, calculates total on backend)
app.post('/api/orders', (req, res) => {
  const { canteenId, studentName, studentId, pickupTime, items } = req.body || {};

  if (!canteenId || typeof canteenId !== 'string') {
    return res.status(400).json({ error: 'Please select a canteen.' });
  }

  const canteen = db.prepare('SELECT id, name FROM canteens WHERE id = ?').get(canteenId);
  if (!canteen) {
    return res.status(404).json({ error: 'Selected canteen does not exist.' });
  }

  const trimmedName = typeof studentName === 'string' ? studentName.trim() : '';
  const trimmedStudentId = typeof studentId === 'string' ? studentId.trim() : '';
  const trimmedPickup = typeof pickupTime === 'string' ? pickupTime.trim() : '';

  if (trimmedName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (trimmedStudentId.length < 3) {
    return res.status(400).json({ error: 'Please enter a valid LNCT Student ID / Roll Number.' });
  }
  if (!trimmedPickup) {
    return res.status(400).json({ error: 'Please select a preferred pickup time.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty. Add at least one food item.' });
  }

  // Merge duplicate menuItemIds if sent
  const quantityByItemId = new Map();
  for (const entry of items) {
    const menuItemId = Number(entry?.menuItemId);
    const quantity = Number(entry?.quantity);

    if (!Number.isInteger(menuItemId) || menuItemId <= 0) {
      return res.status(400).json({ error: 'Invalid menu item in order.' });
    }
    if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 20) {
      return res.status(400).json({ error: 'Item quantity must be between 1 and 20.' });
    }

    quantityByItemId.set(menuItemId, (quantityByItemId.get(menuItemId) || 0) + quantity);
  }

  const findMenuItem = db.prepare(
    'SELECT id, canteen_id, name, price, available FROM menu_items WHERE id = ?'
  );

  const validatedLines = [];
  let totalAmount = 0;

  for (const [menuItemId, quantity] of quantityByItemId.entries()) {
    const menuItem = findMenuItem.get(menuItemId);
    if (!menuItem) {
      return res.status(400).json({ error: `Menu item #${menuItemId} does not exist.` });
    }
    if (menuItem.canteen_id !== canteenId) {
      return res.status(400).json({
        error: `"${menuItem.name}" does not belong to ${canteen.name}. Orders can only contain items from one canteen.`
      });
    }
    if (menuItem.available !== 1) {
      return res.status(400).json({
        error: `"${menuItem.name}" is currently sold out at ${canteen.name}. Please remove it from your cart.`
      });
    }

    totalAmount += menuItem.price * quantity;
    validatedLines.push({
      menu_item_id: menuItem.id,
      item_name: menuItem.name,
      unit_price: menuItem.price,
      quantity
    });
  }

  const createOrderTx = db.transaction(() => {
    const tempOrderNumber = `TEMP-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const insertOrder = db.prepare(`
      INSERT INTO orders (order_number, canteen_id, student_name, student_id, pickup_time, total_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, 'Placed')
    `);

    const info = insertOrder.run(
      tempOrderNumber,
      canteenId,
      trimmedName,
      trimmedStudentId.toUpperCase(),
      trimmedPickup,
      totalAmount
    );

    const newOrderId = Number(info.lastInsertRowid);
    const finalOrderNumber = `CB-${1000 + newOrderId}`;

    db.prepare('UPDATE orders SET order_number = ? WHERE id = ?').run(
      finalOrderNumber,
      newOrderId
    );

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const line of validatedLines) {
      insertOrderItem.run(
        newOrderId,
        line.menu_item_id,
        line.item_name,
        line.unit_price,
        line.quantity
      );
    }

    return newOrderId;
  });

  const createdId = createOrderTx();
  const createdOrder = getOrderWithItemsById(createdId);

  res.status(201).json({ order: createdOrder });
});

// 5 & 7. Fetch recent orders with optional filters (canteenId, status, studentId)
app.get('/api/orders', (req, res) => {
  const { canteenId, status, studentId } = req.query;

  const conditions = [];
  const params = [];

  if (canteenId && canteenId !== 'all') {
    conditions.push('o.canteen_id = ?');
    params.push(String(canteenId));
  }

  if (status && status !== 'all') {
    if (!ORDER_STATUSES.includes(String(status))) {
      return res.status(400).json({ error: 'Invalid status filter.' });
    }
    conditions.push('o.status = ?');
    params.push(String(status));
  }

  if (studentId && String(studentId).trim() !== '') {
    conditions.push('UPPER(o.student_id) LIKE ?');
    params.push(`%${String(studentId).trim().toUpperCase()}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const orders = db
    .prepare(
      `SELECT o.*, c.name AS canteen_name, c.location AS canteen_location
       FROM orders o
       JOIN canteens c ON c.id = o.canteen_id
       ${whereClause}
       ORDER BY o.id DESC
       LIMIT 100`
    )
    .all(...params);

  res.json({ orders: attachItemsToOrders(orders) });
});

// Fetch single order by numeric ID or order_number (e.g. CB-1001)
app.get('/api/orders/:idOrNumber', (req, res) => {
  const { idOrNumber } = req.params;
  const order = db
    .prepare(
      `SELECT o.*, c.name AS canteen_name, c.location AS canteen_location
       FROM orders o
       JOIN canteens c ON c.id = o.canteen_id
       WHERE o.order_number = ? OR o.id = ?`
    )
    .get(idOrNumber, Number(idOrNumber) || -1);

  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  res.json({ order: attachItemsToOrders([order])[0] });
});

// 6. Update order status
app.patch('/api/orders/:id/status', (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body || {};

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({ error: 'Invalid order ID.' });
  }

  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `Invalid status. Allowed values: ${ORDER_STATUSES.join(', ')}`
    });
  }

  const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(orderId);
  if (!existing) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
  const updatedOrder = getOrderWithItemsById(orderId);

  res.json({ order: updatedOrder });
});

// Demo reset endpoint for classroom demonstration
app.post('/api/demo/reset', (_req, res) => {
  resetDemoData();
  res.json({ message: 'Demo data has been reset to initial sample state.' });
});

// Fallback error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error. Please try again.' });
});

app.listen(PORT, () => {
  console.log(`CampusBite API server running on http://localhost:${PORT}`);
});
