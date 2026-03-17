# Portfolio Builder (Full Stack MERN)

This repo contains:

- `student-portfolio-builder/`: React (Create React App) frontend
- `server/`: Express + MongoDB backend (auth + portfolio publish)

## Local development

### 1) Start MongoDB (Compass/local)

Make sure a local MongoDB server is running (Compass just connects to it).

Default backend DB URL:

- `mongodb://127.0.0.1:27017/portfolio_builder`

### 2) Backend

Create `server/.env` (example in `server/.env.example`).

From `server/`:

```bash
npm install
npm run dev
```

Backend runs on `http://localhost:5000`.

### 3) Frontend

Create `student-portfolio-builder/.env` (example in `student-portfolio-builder/.env.example`).

From `student-portfolio-builder/`:

```bash
npm install
npm start
```

Frontend runs on `http://localhost:3000`.

## App flow

- **Signup/Login**: stored in MongoDB (`users` collection)
- **Builder**: edits your draft portfolio
- **Save**: saves draft into MongoDB
- **Publish**: snapshots draft as `published` and makes it public at `/{username}`

Public portfolios are served by the React app route `/{username}`, which fetches data from the backend endpoint:

- `GET /api/public/:username`

## Deployment (Vercel + Render + MongoDB Atlas)

### Backend on Render

- **Build command**: `npm install`
- **Start command**: `npm start`
- **Root directory**: `server`
- **Environment variables**:
  - `MONGODB_URI`: your MongoDB connection string (Atlas recommended for cloud)
  - `JWT_SECRET`: a long random secret
  - `CLIENT_ORIGIN`: your Vercel frontend URL (e.g. `https://your-app.vercel.app`)
  - `PORT`: Render sets this automatically (you can omit)

### Frontend on Vercel

- **Root directory**: `student-portfolio-builder`
- **Environment variables**:
  - `REACT_APP_API_URL`: your Render backend URL (e.g. `https://your-backend.onrender.com`)

After deploying:

- Login and click **Publish**
- Your public portfolio becomes available at:
  - `https://your-frontend.vercel.app/<username>`

