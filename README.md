# 🚀 Production Management System

A full-stack Production Management System built using modern web technologies to manage orders, production, inventory, attendance, and more.

---

## 🧰 Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- File-based JSON storage (for development)

---

## ✨ Features

- Orders Management
- Production Tracking
- Purchases
- Inventory / Stock Management
- Attendance Management
- Users & Roles
- Quotations
- Wastage Management
- Backend-driven state (Zustand removed)

---

## 📁 Project Structure

production-management-system/
├── frontend/ # React + Vite app
└── backend/ # Node.js + Express API

---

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
