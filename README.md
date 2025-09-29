# Microservices Example Demonstrator (React + Vite + Tailwind v4)

Demo SPA for a microservices system (User, Auth, Order, Payment, API Gateway, PostgreSQL).

## Architecture Diagram

![React Components](diagrams/diagram-react-component.png)

## Requirements
- Node.js 18+

## Install & Run
```bash
npm install
npm run dev
```
- App: http://localhost:5173

## Build
```bash
npm run build
npm run preview
```

## Environment
Create `.env` (keep secrets local) and commit `.env.example`:
```
VITE_API_MODE=gateway
VITE_GATEWAY_URL=http://localhost:8080
VITE_AUTH_URL=http://localhost:3001
VITE_USER_URL=http://localhost:3002
VITE_ORDER_URL=http://localhost:3003
VITE_PAYMENT_URL=http://localhost:3004
```

## Tech
- React 18, React Router
- Vite (rolldown-vite)
- Tailwind CSS v4 (`@import "tailwindcss"` in `src/style.css`)

## Structure
```
src/
  App.jsx
  main.jsx
  style.css
  components/RequestLogger.jsx
  context/ApiContext.jsx
  context/AuthContext.jsx
  network/apiClient.js
  pages/AuthPage.jsx
  pages/UserProfile.jsx
  pages/OrdersPage.jsx
  pages/PaymentPage.jsx
```

## Notes
- RequestLogger shows recent API calls with JSON/HTML formatting
- ApiClient supports gateway or direct mode via env
