# Conversational AI Order Management System

Production-ready hackathon app for precision manufacturing operations.  
It replaces email/spreadsheet workflows with a chat-first order command center.

## Features Implemented

- Chat-based order creation with NLP extraction (part, material, quantity, deadline)
- Status updates via chat (`Received -> In Review -> Accepted`)
- Quality logging via chat with timestamps
- Dashboard with color-coded status cards and latest quality update
- Bonus intent queries:
  - `Show all accepted orders`
  - `List pending orders`
  - `Which orders have issues?`
- Typing animation, message timestamps, auto-increment order IDs
- Robust error handling (`Order not found`, parse failure suggestions)
- Regex/keyword-first parser with optional OpenAI fallback only on parse failure

---

## Project Structure

```text
conversational-ai-order-management/
  backend/
    server.js
    routes/
      orderRoutes.js
    controllers/
      orderController.js
    services/
      parserService.js
  frontend/
    src/
      components/
        ChatBox.jsx
        OrderDashboard.jsx
        OrderCard.jsx
      utils/
        parser.js
```

---

## 1) Backend Setup

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Backend starts at `http://localhost:5000`.

### API Endpoints

- `GET /api/health`
- `GET /api/orders`
- `POST /api/orders/chat`
- `POST /api/orders/create-order`
- `POST /api/orders/update-status`
- `POST /api/orders/add-quality`

Example body:

```json
{
  "message": "I need 200 titanium flanges, 80mm bore, delivered by July 20"
}
```

---

## 2) Frontend Setup

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend starts at `http://localhost:5173`.

---

## 3) NLP Strategy (Token-Efficient)

1. **Regex extraction**
   - Quantity: `\d+`
   - Date: natural language (`by June 10`) and ISO (`2025-07-20`)
   - Order ID: `order #3`, `#3`

2. **Keyword mapping**
   - Status intent keywords (`accepted`, `review`, `received`)
   - Query intent keywords (`show/list/which orders`)
   - Quality intent keywords (`quality update`, `inspection`, `defect`)

3. **Fallback**
   - OpenAI API used only when order creation parse fails
   - Controlled by `OPENAI_API_KEY` in backend `.env`

---

## 4) Required Test Cases

Run these in chat UI:

1. `I need 50 steel bolts by June 10`
2. `Mark order #1 as accepted`
3. `Quality update on order #1 - minor scratches`
4. `Show all accepted orders`

Additional:

- `Order #99 is in review` -> should return `Order not found`
- `Which orders have issues?` -> checks quality logs for defect keywords

---

## 5) Deployment

## Backend on Render

1. Push repo to GitHub.
2. Create Render **Web Service** for `/backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment vars:
   - `PORT=10000` (Render default can be used too)
   - `FRONTEND_URL=<your-vercel-url>`
   - `MONGODB_URI=<your-mongodb-uri>`
   - `OPENAI_API_KEY` (optional)
6. Deploy and note backend URL (e.g. `https://your-api.onrender.com`).

## Frontend on Vercel

1. Import repo into Vercel.
2. Set project root to `/frontend`.
3. Framework preset: **Vite**.
4. Add env var:
   - `VITE_API_BASE_URL=https://your-api.onrender.com/api`
5. Deploy.

---

## Demo Script (Hackathon Ready)

1. Create 2-3 orders in natural language.
2. Move one order to `In Review`, another to `Accepted`.
3. Add quality update including issue keywords (`defect`, `scratch`).
4. Run query commands:
   - `Show all accepted orders`
   - `Which orders have issues?`
5. Highlight dashboard status colors and latest quality feed.

---

## Notes

- Storage is persistent via MongoDB (`mongoose`).
- For local setup, ensure MongoDB is running at `mongodb://127.0.0.1:27017/ordersDB`.