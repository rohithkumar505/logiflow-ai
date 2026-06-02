# 🚚 LogiFlow AI — Supply Chain Intelligence Dashboard

> An AI-powered logistics and supply chain management platform with real-time shipment tracking, route optimization, demand forecasting, and voice command capabilities.

![LogiFlow AI](https://img.shields.io/badge/LogiFlow-AI%20Powered-8b5cf6?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi)
![Render](https://img.shields.io/badge/Deployed_on-Render-46E3B7?style=for-the-badge&logo=render)

---

## ✨ Features

- 📦 **Real-Time Shipment Tracking** — live progress updates across active routes
- 🗺️ **Interactive Route Map** — visual US logistics network
- 🤖 **AI Route Optimization** — A-Star weather-avoidance routing algorithm
- 📊 **Demand Forecasting** — Prophet seasonal forecasting model
- 🎙️ **Voice Commands** — hands-free control via Web Speech API
- ⚠️ **Inventory Alerts** — critical stock level monitoring

## 🛠️ Tech Stack

| Layer     | Technology            |
|-----------|-----------------------|
| Frontend  | HTML5, Vanilla CSS, JavaScript |
| Backend   | Python 3, FastAPI, Uvicorn |
| Charts    | Chart.js              |
| Icons     | Lucide Icons          |
| Fonts     | Plus Jakarta Sans     |

## 🚀 Running Locally

### Backend
```bash
pip install -r requirements.txt
python server.py
# → http://localhost:8000
```

### Frontend
Open `index.html` directly in your browser, or serve it:
```bash
npx serve .
```

## ☁️ Deployment (Render)

This project uses a `render.yaml` Blueprint for one-click deployment:

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New → Blueprint**
3. Connect your GitHub repo
4. Render will auto-deploy both the backend and frontend

## 📡 API Endpoints

| Method | Endpoint              | Description                    |
|--------|-----------------------|--------------------------------|
| GET    | `/`                   | Health check                   |
| GET    | `/api/shipments`      | List all shipments             |
| POST   | `/api/shipments`      | Create a new shipment          |
| GET    | `/api/optimize-route` | Get optimized route data       |
| GET    | `/api/forecast`       | Get demand forecast            |

---

Made with ❤️ for the Hackathon
