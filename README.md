# 🔥 DealHunter
**Compare prices across Amazon, Flipkart, Croma, Myntra and 50+ Indian stores instantly.**

---

## ⚡ Quick Start (3 steps)

### Step 1 — Get your free SerpAPI key
1. Go to **https://serpapi.com** and click Sign Up (free)
2. Verify your email
3. Go to Dashboard → copy your **API Key**
> Free plan = **100 searches/month**. No credit card needed.

### Step 2 — Add the key to the backend
```bash
cd backend
cp .env.example .env
```
Open `backend/.env` and replace `your_serpapi_key_here` with your actual key:
```
SERPAPI_KEY=abc123yourkeyhere
```

### Step 3 — Install and run
```bash
# From the root folder (dealhunter/)
npm run install:all    # installs backend + frontend packages
```

Then open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
npm start
# → Running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → Opens http://localhost:5173
```

Open **http://localhost:5173** in your browser. Search for anything!

---

## 📁 Project Structure

```
dealhunter/
├── backend/
│   ├── server.js                  ← Express server entry point
│   ├── .env.example               ← Copy to .env and add your key
│   ├── package.json
│   └── src/
│       ├── routes/
│       │   ├── search.js          ← GET /api/search?q=...
│       │   └── deals.js           ← GET /api/deals/trending
│       ├── services/
│       │   └── serpapi.js         ← All SerpAPI logic lives here
│       └── middleware/
│           └── cache.js           ← 1-hour response cache (saves API quota)
│
└── frontend/
    ├── index.html
    ├── vite.config.js             ← Proxies /api to localhost:5000
    ├── package.json
    └── src/
        ├── App.jsx                ← Main app logic
        ├── index.css              ← All styles
        ├── main.jsx
        ├── components/
        │   ├── ProductCard.jsx    ← Individual product card
        │   ├── ComparePanel.jsx   ← Amazon vs Flipkart comparison
        │   ├── WishlistDrawer.jsx ← Slide-in wishlist
        │   └── Skeleton.jsx       ← Loading placeholders
        ├── hooks/
        │   ├── useToast.js        ← Toast notifications
        │   └── useWishlist.js     ← Wishlist state
        └── utils/
            ├── api.js             ← All backend API calls
            └── helpers.js         ← Price formatting, wishlist storage
```

---

## 🧪 Test the API directly

With backend running, open these in your browser:

```
# Health check (confirms your key is configured)
http://localhost:5000/api/health

# Search for products
http://localhost:5000/api/search?q=iphone+15

# Search sorted by price
http://localhost:5000/api/search?q=samsung+tv&sort=price_asc

# Trending deals
http://localhost:5000/api/deals/trending

# Category deals
http://localhost:5000/api/deals/category/laptops
```

---

## 🚀 Deploy for Free

### Backend → Render.com (free tier)
1. Push your code to GitHub
2. Go to **render.com** → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Add Environment Variable: `SERPAPI_KEY` = your key
6. Also add: `FRONTEND_URL` = your Vercel URL (step below)
7. Deploy → copy the URL e.g. `https://dealhunter-api.onrender.com`

### Frontend → Vercel (free tier)
1. Go to **vercel.com** → Import GitHub repo
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework:** Vite
3. Add Environment Variable:
   - `VITE_API_URL` = your Render backend URL
4. Deploy → your app is live!

---

## 💡 How It Works

```
User types "iPhone 15" → hits Search
         ↓
Frontend calls: GET /api/search?q=iPhone+15
         ↓
Backend checks cache (if cached → returns immediately)
         ↓
Backend calls SerpAPI → Google Shopping India (google.co.in)
         ↓
SerpAPI returns real prices from Amazon, Flipkart, Croma etc.
         ↓
Backend normalises data → converts prices to ₹ → sorts results
         ↓
Backend caches result for 1 hour (saves your 100 free searches)
         ↓
Frontend shows:
  - Amazon vs Flipkart comparison panel
  - "Lowest price found" callout
  - All stores product grid
  - Filter by store / sort by price / rating / discount
```

---

## 🔒 Managing Your 100 Free Searches

The backend caches every search for **1 hour**.
This means:
- "iPhone 15" searched 50 times in an hour = **uses only 1 search credit**
- Smart usage = 100 credits can last all month for personal use

To clear cache manually:
```bash
curl -X POST http://localhost:5000/api/admin/clear-cache
```

---

## ❓ Troubleshooting

**"SerpAPI key not configured" banner shows**
→ Check `backend/.env` has `SERPAPI_KEY=yourkey` (no spaces, no quotes)
→ Restart backend after editing .env

**"Search failed" error**
→ Open `http://localhost:5000/api/health` — does it say `apiKeyConfigured: true`?
→ If not, your key is wrong or not saved

**CORS error in browser console**
→ Make sure backend is running on port 5000
→ Check `FRONTEND_URL` in backend `.env` matches your frontend URL

**No results for a search**
→ Try broader terms: "earphones" instead of a very specific model
→ SerpAPI searches Google Shopping India — very specific SKUs may not appear

**npm install fails**
→ Make sure Node.js 16+ is installed: `node --version`
→ Run `npm install` inside `backend/` and `frontend/` separately

---

## 📊 SerpAPI Free Plan Details

| Metric | Free Plan |
|--------|-----------|
| Searches/month | 100 |
| Results per search | Up to 40 |
| Price | $0 (no credit card) |
| Upgrade | $50/month → 5,000 searches |

For personal use, 100/month is plenty with caching enabled.

---

## 🛠 Customization Tips

**Add more categories** → Edit the `CATEGORIES` array in `frontend/src/App.jsx`

**Change cache duration** → Edit `CACHE_TTL` in `backend/.env` (seconds)

**Add more store mappings** → Edit `STORE_MAP` in `backend/src/services/serpapi.js`

**Change currency conversion rate** → Edit `inrRate` in `serpapi.js` (currently 83)
