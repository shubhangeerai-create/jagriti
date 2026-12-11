# Jagriti backend (FastAPI + MongoDB)

## 1. Create a free MongoDB Atlas database (one time)
1. Go to mongodb.com/atlas and sign up (Google sign-in works).
2. Create a **free (M0)** cluster. Pick the nearest region (for India: Mumbai).
3. Database Access: add a database user. Choose a username and a password with only letters and numbers.
4. Network Access: add IP address. For development choose "Allow access from anywhere" (0.0.0.0/0). Restrict it later.
5. Click Connect, then Drivers, then copy the connection string. It looks like
   `mongodb+srv://USER:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   Replace `<password>` with your real password.

## 2. Run the backend (Windows PowerShell, inside the `backend` folder)
```
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
Open `.env`, paste your connection string in `MONGODB_URI`, set `JWT_SECRET` and your admin email and password. Then:
```
python -m app.seed.seed
uvicorn app.main:app --reload
```
Open http://localhost:8000/docs for the interactive API page.
Mac/Linux: use `source venv/bin/activate` and `cp .env.example .env`.

## Try it without Atlas (memory only, data is lost when you stop)
PowerShell: `$env:USE_MOCK_DB="true"; uvicorn app.main:app --reload`

## Tests
`pip install -r requirements-dev.txt` then `pytest` (uses the memory database, so it does not touch Atlas)
