# Personal Goal Tracker

A full-stack web application to help users set, track, and manage their personal goals.

## Technology Stack
- **Frontend**: React.js, Vanilla CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JWT, Google OAuth

## Complete Folder Structure
```
goal/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB URI (local or MongoDB Atlas)
- Google OAuth Client ID

### Backend Setup
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in your variables: `cp .env.example .env`
4. Start the server (development): `npm run dev`

### Frontend Setup
1. Navigate to the `frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the Vite dev server: `npm run dev`

## Deployment Guide
1. **Database**: Use MongoDB Atlas for a free tier hosted database.
2. **Backend**: Deploy on Render, Railway, or Heroku. Ensure you add your Environment Variables there.
3. **Frontend**: Deploy on Vercel, Netlify, or Render. Build command: `npm run build`, Publish directory: `dist`.
