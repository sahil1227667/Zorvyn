# Finance Dashboard UI (Frontend Assignment)

A clean, interactive finance dashboard built from scratch with **HTML, CSS, and vanilla JavaScript**.

This project matches the assignment requirements and demonstrates:
- dashboard summary cards
- time-based visualization (monthly balance trend)
- categorical visualization (spending breakdown)
- transactions list with filtering, sorting, and search
- simulated role-based UI (`Viewer` / `Admin`)
- insights section
- state management with persistent storage
- responsive layout and empty-state handling

---

## 1) How this meets the requirements

### Dashboard Overview
- **Summary cards**: Total Balance, Income, Expenses
- **Time-based chart**: SVG line chart for last 6 months balance trend
- **Categorical chart**: donut chart (CSS conic gradient) for expense categories

### Transactions Section
- Displays **date, amount, category, and type**
- Includes:
  - **Search** (category/amount)
  - **Filter** (type/category)
  - **Advanced filter** (month, min amount, max amount)
  - **Grouping** (none/category/type/month)
  - **Sort** (date and amount)

### Basic Role-Based UI
- `Viewer`: read-only mode
- `Admin`: can add and edit transactions
- Role switcher is available in the top bar

### Insights Section
- Highest spending category
- Monthly expense comparison (current month vs previous month)
- Average expense transaction

### State Management
Managed in a central `state` object (`app.js`) with:
- transactions data
- current role
- filters/search/sort
- theme mode

Persistence is handled via `localStorage`.

### UI/UX
- Responsive layout for desktop/tablet/mobile
- Clean and readable visual hierarchy
- Empty states for charts and filtered transaction results

---

## 2) Run locally

No build setup required.

1. Open the project folder in VS Code.
2. Open `index.html` directly in a browser, or use a local static server.

---

## 3) Project structure

- `index.html` – layout and semantic structure
- `styles.css` – responsive styles and theming
- `app.js` – application state, rendering logic, filtering/sorting, charts, RBAC simulation
- `netlify.toml` – deployment + caching headers + SPA fallback for Netlify
- `vercel.json` – deployment headers for Vercel
- `.gitignore` – clean repository defaults

---

## 4) Optional enhancements included

- Dark mode toggle
- Data persistence with `localStorage`
- Mock API integration (`Sync Mock API` button with simulated network delay)
- Export functionality (CSV and JSON using current filtered results)
- Smooth micro-interactions (button hover, chart animation, modal and toast workflow)

---

## 5) Notes / assumptions

- Currency is displayed in INR for consistency.
- Data is seeded with mock transactions and remains editable in-browser.
- This is intentionally frontend-only (no backend integration), aligned with the assignment scope.

---

## 6) Deployment ready setup

This project is now deployment-ready for static hosting.

### Netlify
1. Push this folder to a Git repository.
2. In Netlify, create a new site from that repository.
3. Build command: **(leave empty)**
4. Publish directory: `.`

`netlify.toml` is already included with:
- publish directory
- caching headers
- SPA-style fallback redirect

### Vercel
1. Import the repository in Vercel.
2. Framework preset: **Other**
3. Build command: **(leave empty)**
4. Output directory: **(leave empty)**

`vercel.json` is already included with production headers.

### GitHub Pages
1. Push to GitHub.
2. In repository settings, enable Pages from the main branch root (`/`).
3. Wait for GitHub Pages URL generation and open it.

### Pre-deploy checklist
- Verify role switch (`Viewer`/`Admin`)
- Verify mock API sync and local persistence
- Verify CSV/JSON export
- Verify responsive layout on mobile width
- Verify dark mode and toast interactions
