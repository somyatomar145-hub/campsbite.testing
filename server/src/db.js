import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CANTEENS, MENU_ITEMS, SAMPLE_ORDERS } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultDbPath = path.resolve(__dirname, '..', 'campusbite.db');
const dbPath = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : defaultDbPath;

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export const ORDER_STATUSES = [
  'Placed',
  'Preparing',
  'Ready for Pickup',
  'Collected'
];

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS canteens (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      timing TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      canteen_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      available INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (canteen_id) REFERENCES canteens(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      canteen_id TEXT NOT NULL,
      student_name TEXT NOT NULL,
      student_id TEXT NOT NULL,
      pickup_time TEXT NOT NULL,
      total_amount INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Placed',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (canteen_id) REFERENCES canteens(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      menu_item_id INTEGER NOT NULL,
      item_name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
    );
  `);
}

function insertSeedData() {
  const insertCanteen = db.prepare(`
    INSERT INTO canteens (id, name, location, description, timing)
    VALUES (@id, @name, @location, @description, @timing)
  `);

  const insertMenuItem = db.prepare(`
    INSERT INTO menu_items (canteen_id, name, category, price, available)
    VALUES (@canteen_id, @name, @category, @price, @available)
  `);

  const findMenuItem = db.prepare(`
    SELECT id, name, price
    FROM menu_items
    WHERE canteen_id = ? AND name = ?
  `);

  const insertOrder = db.prepare(`
    INSERT INTO orders (order_number, canteen_id, student_name, student_id, pickup_time, total_amount, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (order_id, menu_item_id, item_name, unit_price, quantity)
    VALUES (?, ?, ?, ?, ?)
  `);

  const seedTx = db.transaction(() => {
    for (const canteen of CANTEENS) {
      insertCanteen.run(canteen);
    }

    for (const item of MENU_ITEMS) {
      insertMenuItem.run(item);
    }

    for (const order of SAMPLE_ORDERS) {
      let total = 0;
      const resolvedItems = [];

      for (const line of order.items) {
        const menuRow = findMenuItem.get(order.canteen_id, line.itemName);
        if (!menuRow) continue;
        total += menuRow.price * line.quantity;
        resolvedItems.push({
          menu_item_id: menuRow.id,
          item_name: menuRow.name,
          unit_price: menuRow.price,
          quantity: line.quantity
        });
      }

      const info = insertOrder.run(
        order.order_number,
        order.canteen_id,
        order.student_name,
        order.student_id,
        order.pickup_time,
        total,
        order.status
      );

      for (const resolved of resolvedItems) {
        insertOrderItem.run(
          info.lastInsertRowid,
          resolved.menu_item_id,
          resolved.item_name,
          resolved.unit_price,
          resolved.quantity
        );
      }
    }
  });

  seedTx();
}

export function seedDatabaseIfEmpty() {
  initSchema();
  const row = db.prepare('SELECT COUNT(*) AS count FROM canteens').get();
  if (row.count === 0) {
    insertSeedData();
  }
}

export function resetDemoData() {
  initSchema();
  const clearTx = db.transaction(() => {
    db.exec(`
      DELETE FROM order_items;
      DELETE FROM orders;
      DELETE FROM menu_items;
      DELETE FROM canteens;
      DELETE FROM sqlite_sequence WHERE name IN ('menu_items', 'orders', 'order_items');
    `);
  });
  clearTx();
  insertSeedData();
}

export default db;
