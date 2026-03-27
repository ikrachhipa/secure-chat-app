# Secure Real-Time Chat Application

This is a modern, secure, full-stack real-time chat application built with React, Node.js, Express, and MongoDB.

## Features Built
1. **Authentication:** JWT-based login, signup, secure password hashing using `bcryptjs`.
2. **Real-time Messaging:** Socket.IO for real-time one-to-one messaging, online/offline presence indicators, and typing indicators.
3. **Security:** End-to-end AES-256 message encryption before saving to the DB. Login rate-limiting and API limiting to prevent spam.
4. **Chat Features:** Send and visually bubble-wrap text messages with delivery timestamps. Search users. Functional delete message routing setup.
5. **Modern Frontend:** Built with React, Vite, CSS variables for theming, Dark-themed beautiful UI. Responsive layout.
6. **Backend:** structured Express REST APIs, scalable sockets implementation, and Mongoose schema design.

## How to Run Locally

### Prerequisites
- Node.js (v18+)
- MongoDB server running locally (or adjust the `MONGO_URI` in `backend/.env` to point to MongoDB Atlas).

### 1. Backend
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server (runs on `http://localhost:5000`):
   ```bash
   npm run dev
   ```

### 2. Frontend
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL (usually `http://localhost:5173`) in your browser to test the application!
