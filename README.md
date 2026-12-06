# CampusBite — LNCT College Canteen Management Prototype

CampusBite is a minimal, practical student canteen pre-ordering and order-management web application built for **LNCT College, Bhopal**. It helps students avoid long lunch-break queues by pre-ordering food from **SUTO**, **Main Canteen**, and **Nescafe**, choosing a pickup time, and collecting orders directly at the counter.

## Tech Stack

- **Frontend:** React + Vite + Plain CSS
- **Backend:** Node.js + Express
- **Database:** SQLite (`better-sqlite3`, persisted locally in `server/campusbite.db`)

## Project Structure

```text
campusbite/
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── lnct-logo.png
│   └── src/
│       ├── api.js
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       └── components/
│           ├── CartPanel.jsx
│           ├── HomeView.jsx
│           ├── MenuView.jsx
│           ├── MyOrdersView.jsx
│           ├── Navbar.jsx
│           ├── OrderConfirmation.jsx
│           ├── StaffDashboard.jsx
│           └── StatusStepper.jsx
└── server/
    ├── package.json
    └── src/
        ├── db.js
        ├── index.js
        └── seedData.js
```

## Database Schema

SQLite automatically initializes and seeds on startup with four tables:

- `canteens` (`id`, `name`, `location`, `description`, `timing`)
- `menu_items` (`id`, `canteen_id`, `name`, `category`, `price`, `available`)
- `orders` (`id`, `order_number`, `canteen_id`, `student_name`, `student_id`, `pickup_time`, `total_amount`, `status`, `created_at`)
- `order_items` (`id`, `order_id`, `menu_item_id`, `item_name`, `unit_price`, `quantity`)

## Environment Variables

| Variable | Where | Default / Example | Description |
| --- | --- | --- | --- |
| `PORT` | Backend (`server`) | `4000` (Render sets automatically) | Express server port |
| `DB_PATH` | Backend (`server`) | `./campusbite.db` | Path to SQLite file (e.g. `/var/data/campusbite.db` on a persistent disk) |
| `CORS_ORIGIN` | Backend (`server`) | `http://localhost:5173` | Comma-separated allowed frontend origins (e.g. `https://campusbite.vercel.app`) |
| `VITE_API_BASE_URL` | Frontend (`client`) | `/api` | Backend API base URL in production (e.g. `https://campusbite-api.onrender.com/api`) |

## Local Setup & Startup

### 1. Install dependencies

From the `campusbite` root directory:

```bash
npm run install:all
```

### 2. Run the Backend Server (Terminal 1)

```bash
cd server
npm run dev
```

The Express API server starts on `http://localhost:4000`.

### 3. Run the Frontend App (Terminal 2)

```bash
cd client
npm run dev
```

The Vite React app starts on `http://localhost:5173` and proxies `/api` requests to `http://localhost:4000`.

## Pushing to GitHub

From the `campusbite` root directory:

```bash
git remote add origin https://github.com/<your-username>/campusbite.git
git branch -M main
git push -u origin main
```

## Deployment Guide (Render + Vercel)

### 1. Deploy Backend on Render

1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repository.
2. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add environment variables in Render:
   - `CORS_ORIGIN`: your Vercel URL (e.g. `https://your-app.vercel.app`)
   - `DB_PATH`: `./campusbite.db` (or `/var/data/campusbite.db` if using a Render Persistent Disk)
4. **Persistent Storage Note**: Render's Free tier uses an ephemeral disk, meaning `campusbite.db` resets on redeploy/sleep. To persist SQLite orders across restarts on Render, attach a **Persistent Disk** mounted at `/var/data` and set `DB_PATH=/var/data/campusbite.db` (or switch `server/src/db.js` to Turso / PostgreSQL if staying on a free tier).
5. Copy your deployed backend URL (e.g. `https://campusbite-api.onrender.com`).

### 2. Deploy Frontend on Vercel

1. Import the same GitHub repository in [Vercel](https://vercel.com).
2. Configure:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add environment variable in Vercel:
   - `VITE_API_BASE_URL`: `https://<your-render-backend>.onrender.com/api`
4. Deploy, then copy the live Vercel URL and set it as `CORS_ORIGIN` on Render.

## API Endpoints

- `GET /api/health` — Server health check
- `GET /api/canteens` — List all 3 canteens (`SUTO`, `Main Canteen`, `Nescafe`)
- `GET /api/canteens/:canteenId/menu` — Fetch menu items for a canteen
- `PATCH /api/menu/:itemId/availability` — Toggle item availability (`Available` / `Sold Out`)
- `POST /api/orders` — Validate items & availability, calculate total on backend, generate unique order number (`CB-xxxx`), and save order
- `GET /api/orders` — Fetch recent orders (supports `?canteenId=...&status=...&studentId=...`)
- `GET /api/orders/:idOrNumber` — Fetch a single order by ID or order number
- `PATCH /api/orders/:id/status` — Update order status (`Placed` → `Preparing` → `Ready for Pickup` → `Collected`)
- `POST /api/demo/reset` — Reset database back to initial sample canteens, menus, and sample orders

## Classroom Demo Guide

1. Open the deployed site (or `http://localhost:5173` locally).
2. On **Home**, choose **SUTO**, **Main Canteen**, or **Nescafe**, add available items, select a pickup time, enter a name and Student ID, and click **Place Order**.
3. Open **Staff Dashboard** (Demo PIN: `1234`), select the same canteen, and advance the order status from **Placed** → **Preparing** → **Ready for Pickup**.
4. Check **Order Confirmation** or **My Orders** to verify the live status update.
5. Use **Reset Demo Data** anytime to restore the initial sample data.
