# Jagriti – Empowering Rural Communities

Jagriti helps people in villages and small towns find Indian government welfare schemes, check whether they may be eligible, and reach the **official** application portal. It is available in simple English and Hindi.

Jagriti is not a government website and does not take applications. Every "Apply" button opens the official government site.

## Features
- Search, filter, sort and paginate government schemes
- Scheme detail pages with documents, steps and FAQs
- Eligibility checker (guidance only, never a guarantee)
- Register, login, forgot password (JWT authentication)
- User dashboard: saved schemes, recently viewed, profile and preferences
- Admin panel: manage schemes, categories, users and view feedback
- English / Hindi language switch
- Contact and feedback form

## Technology
- Frontend: React (Vite), Tailwind CSS, React Router, Framer Motion, Lucide icons
- Backend: Python FastAPI, Pydantic, Motor
- Database: MongoDB (Atlas)
- Auth: JWT, bcrypt password hashing

## Run it on your computer
Needs Node.js 18+, Python 3.11+ and a MongoDB Atlas database (free tier works).

**Backend** (`backend` folder)
```
python -m venv venv
venv\Scripts\activate          # Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # Mac/Linux: cp .env.example .env   (then fill it in)
python -m app.seed.seed
uvicorn app.main:app --reload
```
API docs (Swagger): http://localhost:8000/docs

**Frontend** (`frontend` folder)
```
npm install
npm run dev
```
Open http://localhost:5173

## Environment variables
| Where | Name | Meaning |
|---|---|---|
| backend | `MONGODB_URI` | MongoDB Atlas connection string |
| backend | `JWT_SECRET` | long random text (32+ characters in production) |
| backend | `CORS_ORIGINS` | frontend address(es), comma separated |
| backend | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | first admin, created by the seed script |
| frontend | `VITE_API_URL` | backend address ending in `/api` |

See `backend/.env.example` and `frontend/.env.example`. Never commit a real `.env` file.

## API overview
Interactive documentation is at `/docs` on the running backend. Main groups: `/api/auth`, `/api/users`, `/api/schemes`, `/api/eligibility`, `/api/saved`, `/api/feedback`, `/api/admin`.

## Tests
Backend: `pip install -r requirements-dev.txt` then `pytest` (uses an in-memory database).

## Screenshots
Add screenshots of the home page, explore page, scheme details and admin panel here.

## Deployment
See [DEPLOYMENT.md](DEPLOYMENT.md).

## Important notes
- Scheme summaries are simplified and may be out of date. Verify each one on its official website. The `lastVerified` field is empty until an admin confirms a scheme.
- Statistics and testimonials on the home page are labelled sample data.
- Password-reset emails are not connected yet. In production the reset link is not delivered.
