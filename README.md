# GovBridge

> **AI-Powered Government Scheme Discovery Platform** for Indian citizens

GovBridge connects citizens — especially those in rural areas, with low literacy, or limited tech access — with relevant government welfare schemes. Users can search via voice, document upload, or text in Hindi or English.

---

## 🏛️ Chosen Vertical

**GovTech & Social Welfare** — addressing the information asymmetry that prevents marginalized populations from accessing life-changing government assistance.

---

## 🧠 Approach & Logic

Rather than forcing users through complex forms, GovBridge accepts **messy, real-world inputs**:

1. 🎤 **Voice** — speak in Hindi or English; Google Cloud Speech-to-Text transcribes it
2. 📄 **Document Upload** — photograph an Aadhaar/Ration Card; Gemini Vision OCR extracts details
3. ⌨️ **Text Search** — keywords in any language

The backend routes all inputs through a **multi-agent pipeline**:

```
User Input
    │
    ▼
[Profile Agent]          — infers state, income, occupation from query
    │
    ▼
[Discovery Agent]        — Gemini + Google Search Grounding → live scheme data
    │
    ▼
[Explanation Agent]      — simplifies eligibility into plain language
    │
    ▼
[Language Agent]         — translates to Hindi if requested (Cloud Translation)
    │
    ▼
[Task Agent]             — creates actionable to-do checklist
```

---

## ⚙️ How the Solution Works

1. **Frontend Input**: User provides text, voice audio, or an image via React UI
2. **Backend Analysis**: FastAPI routes the request to the appropriate service
3. **AI Processing**: Gemini `gemini-3.1-flash` processes the input with `google_search_retrieval` enabled for real-time data
4. **State Management**: Results saved to SQLite via SQLAlchemy; pagination avoids duplicates
5. **Response**: Personalised, ranked scheme cards returned to the React UI

---

## 🔑 Google Services Integration (6 Services)

| # | Service | Integration Point | File |
|---|---------|------------------|------|
| 1 | **Gemini API** (`gemini-3.1-flash`) | Core reasoning, multi-agent orchestration, vision analysis | `app/services/gemini_service.py` |
| 2 | **Google Search Grounding** (`google_search_retrieval`) | Real-time scheme data from official portals at inference time | `app/agents/discovery_agent.py` |
| 3 | **Cloud Vision / OCR** | Gemini Vision extracts text from uploaded Aadhaar/Ration Cards | `app/services/ocr_service.py` |
| 4 | **Cloud Translation API** | Bidirectional EN↔HI translation for scheme content | `app/agents/language_agent.py` |
| 5 | **Cloud Speech-to-Text** | Voice transcription for Hindi/English vernacular input | `app/services/speech_service.py` |
| 6 | **Cloud Run** | Serverless container hosting for both backend API and React frontend | `Dockerfile`, `backend/Dockerfile` |

---

## 🏗️ Tech Stack

**Frontend:**
- React 19 + TypeScript
- Vite (build), Tailwind CSS (styling)
- Zustand (state), React Query (data fetching)
- Vitest + React Testing Library (tests)

**Backend:**
- FastAPI (Python 3.11) — all routes `async def`
- SQLAlchemy 2.0 async + SQLite (dev) / PostgreSQL (prod)
- Pydantic v2 (strict typing)
- `google-genai` SDK, `google-cloud-speech`, `google-cloud-translate`
- slowapi (rate limiting), SecurityHeadersMiddleware (HSTS, CSP, X-Frame)

**DevOps:**
- Multi-stage Docker builds (frontend + backend)
- Google Cloud Run (serverless deployment)
- Docker Compose (local development)

---

## 🔒 Security

- CORS locked to specific allowed origins (`*` never used)
- Security headers: `X-Content-Type-Options`, `X-Frame-Options`, `CSP`, `HSTS`, `Permissions-Policy`
- API keys loaded from environment variables, never logged
- Non-root Docker user in production image
- Rate limiting: 60 requests/minute per IP

---

## 🧪 How to Run Tests

### Backend
```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
pytest tests/test_main.py -v --tb=short
```

Expected: **22+ tests** covering `/api/analyze`, `/api/schemes/search`, `/api/voice/transcribe`, security headers, and error handling.

### Frontend
```bash
npm install
npm test
```

Expected: **18+ tests** covering App shell, SchemeCard, SchemeGrid, InputBar, ProfileDrawer, and SkeletonLoader.

---

## 🚀 Local Development

```bash
# Backend
cd backend
cp .env.example .env  # add your GOOGLE_API_KEY
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (separate terminal)
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📝 Assumptions

1. Users have access to a minimal mobile browser (UI is mobile-first responsive)
2. Google API quota is sufficient for batched multi-agent prompt requests per session
3. Schemes returned by Google Search Grounding represent the most currently active version of state policy
4. SQLite is used for development; Cloud AlloyDB/PostgreSQL is the production target

---

## 📁 Repository Structure

```
govbridge/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── agents/            # Multi-agent system
│   │   ├── api/v1/            # REST endpoints
│   │   ├── core/              # Config, DB, security, logging
│   │   ├── services/          # Gemini, OCR, Speech, Translation
│   │   └── schemas/           # Pydantic models
│   ├── tests/                 # pytest test suite
│   └── Dockerfile             # Multi-stage production image
├── src/                       # React frontend
│   ├── components/            # UI components
│   ├── pages/                 # Route pages
│   ├── __tests__/             # Vitest test suite
│   └── api/                   # API client functions
└── Dockerfile                 # Frontend multi-stage image
```
