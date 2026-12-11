# Deployment guide

Database: MongoDB Atlas. Backend: Render. Frontend: Vercel.

## 1. MongoDB Atlas
1. Use the free M0 cluster. In Database Access create a user with a password of letters and numbers.
2. In Network Access add `0.0.0.0/0` (Render has no fixed address on the free plan).
3. Copy the connection string and put your password in it.
4. Run `python -m app.seed.seed` once from your computer (with the same `MONGODB_URI` in `backend/.env`). This adds categories, schemes and the first admin.

## 2. Backend on Render
New > Web Service > connect the GitHub repo, then:
- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health Check Path: `/api/health`
- Environment variables: `PYTHON_VERSION=3.12.8`, `ENV=production`, `MONGODB_URI`, `DB_NAME=jagriti`, `JWT_SECRET` (32+ random characters), `CORS_ORIGINS=http://localhost:5173` (changed in step 4)

In production the app refuses to start with a weak `JWT_SECRET`.

## 3. Frontend on Vercel
Add New > Project > import the repo, then:
- Root Directory: `frontend` (framework: Vite)
- Environment variable: `VITE_API_URL=https://YOUR-RENDER-URL/api`
Deploy. `vercel.json` makes page refreshes work.

## 4. Connect them
Set `CORS_ORIGINS` on Render to your Vercel address (for example `https://jagriti.vercel.app`, no trailing slash). Several addresses can be separated by commas. Render restarts automatically.

## 5. Check
- `https://YOUR-RENDER-URL/api/health` shows `{"status":"ok","database":"ok"}`
- The Vercel site loads schemes, you can register, log in, save a scheme, and the admin panel opens.

## Known limits
- Render's free plan sleeps after inactivity. The first request can take about a minute.
- No email service: forgot-password cannot deliver links in production.
- Restrict the Atlas IP list and add rate limiting before a public launch.
