# Campus Feedback Motion Experience

A separate, motion-driven website for the Campus Feedback Intelligence concept.
Your original Streamlit project is not touched by anything in this folder.

```
backend/    FastAPI + your trained sentiment model + the dataset (copied, never moved)
frontend/   React + Vite + TypeScript + Tailwind + GSAP + Framer Motion + Lenis + Three.js
```

## Run it (Windows PowerShell, two windows)

**Window 1: backend**

```powershell
cd path\to\campus-feedback-motion-experience\backend
.\.venv\Scripts\Activate.ps1        # created in Stage 1
python -m pip install -r requirements.txt
python -m pytest -q
python -m uvicorn app.main:app --reload --port 8000
```

**Window 2: frontend** (needs Node.js 18+; check with `node -v`)

```powershell
cd path\to\campus-feedback-motion-experience\frontend
npm install
npm run dev
```

Open http://localhost:5173. If the API is elsewhere, copy `.env.example` to `.env` and edit `VITE_API_URL`.

Optional checks: `npm run typecheck` and `npm run build`.

## API used by the frontend

| Endpoint | Used for |
|---|---|
| `GET /api/snippets` | Real anonymised review cards in the 3D scene |
| `GET /api/overview` | Counts, sentiment distribution |
| `GET /api/categories` | Category tiles (rule-based grouping, 68% coverage) |
| `GET /api/keywords` | Word list (most frequent annotated opinion phrases) |
| `POST /api/predict` | Prediction playground (the real trained model) |
| `GET /api/model` | Metrics, confusion matrix, limitations |
| `GET /api/health` | Offline notice |

If the backend is down the site says so; it never shows invented numbers.

## Page structure

Hero (masked-line reveal, floating cards) → pinned story (scatter → three sentiment piles → ring with filter pills) →
sentiment (animated donut) → categories (tilt cards + detail sheet) → words (scroll-lit list) → playground →
dark model section → footer with dataset attribution.

## Backend files added in Stage 2 (additive)

`app/services/insights.py`, `app/routers/insights.py`, `tests/test_insights.py`, and two lines in `app/main.py`
registering the router. All Stage 1 files are otherwise unchanged.
