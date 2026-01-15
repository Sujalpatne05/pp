# Production Management System

A full-stack Production Management System.

## 📦 Projects
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express (File-based JSON storage)

## 📁 Structure
- `/frontend` → Frontend application
- `/backend` → Backend API server

production-management-system/
├── frontend/
│   └── README.md   (optional)
├── backend/
│   ├── server.js
│   ├── data/
│   └── README.md   
└── README.md       

## 🚀 Getting Started

### Backend Setup
```bash
cd backend
npm install
npm run dev

Server will run at:
http://localhost:5000

### Frontend Setup
cd frontend
npm install
npm run dev

Frontend will run at:
http://localhost:3000

🔐 Environment Variables
Frontend (frontend/.env)
VITE_API_URL=http://localhost:5000/api

Backend (backend/.env)
PORT=5000
