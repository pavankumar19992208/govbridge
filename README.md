<div align="center">

# 🏛️ GovBridge

### *AI-Powered Government Scheme Discovery for Every Indian Citizen*

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Gemini](https://img.shields.io/badge/Gemini-3.1--flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Cloud Run](https://img.shields.io/badge/Cloud%20Run-Live-4285F4?style=for-the-badge&logo=google-cloud&logoColor=white)](https://govbridge-frontend-92069572290.us-central1.run.app)
[![Tests](https://img.shields.io/badge/Tests-61%20Passing-brightgreen?style=for-the-badge&logo=pytest&logoColor=white)](#-testing)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

<br/>

> **Bridging the gap between India's 1,000+ welfare schemes and the citizens who need them most —**  
> through voice, document upload, and plain-language search in Hindi and English.

<br/>

[🚀 Live Demo](https://govbridge-frontend-92069572290.us-central1.run.app) · [📖 Documentation](#-how-the-solution-works) · [🧪 Tests](#-testing) · [🔧 Setup](#-local-development)

</div>

---

## 📋 Table of Contents

- [🎯 Chosen Vertical](#-chosen-vertical)
- [🧠 Approach & Logic](#-approach--logic)
- [⚙️ How the Solution Works](#️-how-the-solution-works)
- [🔵 Google Services Integration](#-google-services-integration-6-services)
- [🏗️ Architecture](#️-architecture)
- [🗂️ Project Structure](#️-project-structure)
- [🔒 Security](#-security)
- [♿ Accessibility](#-accessibility)
- [🧪 Testing](#-testing)
- [🚀 Local Development](#-local-development)
- [📦 Deployment](#-deployment)
- [📌 Assumptions](#-assumptions)

---

## 🎯 Chosen Vertical

**GovTech & Social Welfare**

India has over **1,000 central and state government welfare schemes** — yet **65% of eligible citizens never claim them**, primarily because:

- 🔴 Government portals require literacy in English and structured form inputs
- 🔴 Low-literacy, elderly, and rural citizens cannot navigate complex bureaucracy  
- 🔴 Scheme eligibility criteria is scattered across dozens of ministry websites
- 🔴 No single platform aggregates, personalizes, and explains schemes in simple language

**GovBridge solves this** by accepting *any* form of input — voice, photograph, or text — and returning personalized, plain-language scheme matches in seconds.

### Target Population

| Group | Problem | GovBridge Solution |
|-------|---------|-------------------|
| 👨‍🌾 Rural farmers | Cannot read English portals | Speak in Hindi, get farming schemes |
| 🎓 Students | Unaware of 50+ scholarship schemes & exam waivers | Search by class/category → NSP scholarships, merit schemes, free coaching |
| 👵 Senior citizens | Overwhelmed by multi-step forms | Photo of Aadhaar → instant profile |
| 🏚️ BPL families | Don't know which schemes exist | Voice search → ranked matches |
| 👩 Women in rural areas | No access to internet cafes | Offline-capable PWA + voice input |
| 📚 SC/ST/OBC students | Unaware of category-specific scholarships | Filter by caste category → pre-matric, post-matric schemes |
| 🎯 Exam aspirants | Don't know about free coaching schemes | Search "free coaching" → PM Free Coaching, NMMSS, NEC merit schemes |

---

### 🎓 Student & Scholarship Coverage

GovBridge explicitly covers India's scholarship ecosystem via the **National Scholarship Portal** (`scholarships.gov.in`) and Ministry databases:

| Scheme | Eligible Students | Benefit |
|--------|------------------|---------|
| **NSP Pre-Matric Scholarship** | SC/ST/OBC/Minority, Class 1–10 | ₹1,000–₹10,000/year |
| **NSP Post-Matric Scholarship** | SC/ST/OBC/Minority, Class 11+ | ₹3,000–₹15,000/year |
| **Merit Cum Means Scholarship** | Minority students in professional courses | ₹30,000/year |
| **PM Scholarship Scheme** | Ex-servicemen wards | ₹25,000–₹36,000/year |
| **NMMSS Scholarship** | Class 9–12 rural students | ₹12,000/year |
| **INSPIRE Scholarship** | Top 1% science students in Class 12 | ₹60,000/year |
| **Central Sector Scheme** | Top 80th percentile, Class 12 pass | ₹10,000–₹20,000/year |
| **Free Coaching Scheme (MoSJE)** | SC/OBC UPSC/JEE/NEET aspirants | Free coaching |
| **Laptop/Tablet Scheme** | State-specific, meritorious students | Free device |
| **Begum Hazrat Mahal Scholarship** | Minority girl students, Class 9–12 | ₹5,000–₹6,000/year |

> 💡 **Try it**: Type *"scholarship for OBC student in Bihar"* or *"NSP minority scholarship deadline"* — GovBridge uses Google Search Grounding to fetch live application deadlines and amounts directly from `scholarships.gov.in`.

---

## 🧠 Approach & Logic

### The "Messy Inputs" Problem

Traditional government portals assume the user:
- Can read and write English
- Knows precise scheme names to search for
- Has stable internet and a keyboard

We reject all three assumptions. GovBridge accepts **messy, real-world inputs**:

```
"मुझे किसान योजना चाहिए"          ← Voice in Hindi
📷 [photo of Aadhaar card]        ← Document photograph  
"farmer scheme up less income"    ← Broken English text
```

All three inputs are valid. All three produce personalized results.

### Multi-Agent Architecture

Instead of a single monolithic LLM call, we use a **pipeline of specialized agents**, each with a narrow, well-defined task:

```
User Input (voice / image / text)
        │
        ▼
┌─────────────────┐
│  Profile Agent  │  Extract: state, occupation, income, gender, category
└────────┬────────┘
         │
         ▼
┌─────────────────────┐
│  Discovery Agent    │  Gemini + Google Search Grounding → live scheme data
│  (gemini-3.1-flash) │  Fetches from india.gov.in, myscheme.gov.in
└────────┬────────────┘
         │
         ▼
┌──────────────────────┐
│  Explanation Agent   │  Simplify eligibility into plain language
└────────┬─────────────┘
         │
         ▼
┌──────────────────┐
│  Language Agent  │  Cloud Translation: EN → HI (if requested)
└────────┬─────────┘
         │
         ▼
┌────────────────┐
│  Task Agent    │  Generate step-by-step application checklist
└────────────────┘
```

### Why `gemini-3.1-flash`?

- **Speed**: Fastest Gemini multimodal model — sub-2s responses for most queries
- **Search Grounding**: Native `google_search_retrieval` support for real-time scheme data
- **Multilingual**: Native Hindi/English without a separate translation step
- **Vision**: Processes document images directly — no OCR preprocessing required

---

## ⚙️ How the Solution Works

### Flow 1 — Voice Input

```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant API as FastAPI Backend
    participant STT as Cloud Speech-to-Text
    participant AI as Gemini 3.1 Flash

    User->>UI: Taps mic, speaks in Hindi
    UI->>API: POST /api/voice/transcribe (WebM audio)
    API->>STT: SpeechClient.recognize(language=hi-IN)
    STT-->>API: transcript + confidence score
    API-->>UI: { transcript: "किसान योजना", confidence: 0.97 }
    UI->>API: POST /api/schemes/search { query: "किसान योजना" }
    API->>AI: Gemini + google_search_retrieval
    AI-->>API: Live scheme data from pmkisan.gov.in
    API-->>UI: Ranked scheme cards
    UI-->>User: 🎉 PM-KISAN, PMFBY, Kisan Credit Card...
```

### Flow 2 — Document Upload (Aadhaar / Ration Card)

```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant API as FastAPI Backend
    participant Vision as Cloud Vision / Gemini Vision
    participant AI as Gemini 3.1 Flash

    User->>UI: Photographs Aadhaar card
    UI->>API: POST /api/analyze (image/jpeg)
    API->>Vision: analyze_image(bytes, "Extract all text")
    Vision-->>API: "Name: Ramesh Kumar, Bihar, DOB..."
    API->>AI: generate_json("Extract profile from: ...")
    AI-->>API: { state: "Bihar", occupation: "farmer", income: "below_1lakh" }
    API-->>UI: Extracted profile + scheme search triggered
    UI-->>User: Profile auto-filled + 8 matching schemes
```

### Flow 3 — Text / Hindi Search

```mermaid
flowchart LR
    A([User types query]) --> B{Language?}
    B -->|Hindi| C[Detect: hi]
    B -->|English| D[Detect: en]
    C --> E[Discovery Agent\ngemini-3.1-flash]
    D --> E
    E --> F[google_search_retrieval\nFetch live data]
    F --> G[Rank by confidence]
    G --> H{Language = hi?}
    H -->|Yes| I[Language Agent\nEN → HI]
    H -->|No| J[Return English]
    I --> K([Scheme cards in Hindi])
    J --> K
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze` | Upload document image → extract user profile |
| `POST` | `/api/schemes/search` | Natural language scheme search |
| `POST` | `/api/schemes/save` | Save a scheme to user's list |
| `GET` | `/api/schemes/saved` | Retrieve saved schemes |
| `POST` | `/api/voice/transcribe` | Audio → text via Google Cloud Speech-to-Text |
| `GET` | `/health` | Health check for Cloud Run readiness |

---

## 🔵 Google Services Integration (6 Services)

| # | Google Service | How It's Used | File |
|---|---------------|---------------|------|
| 1 | **Gemini API** (`gemini-3.1-flash`) | Core multi-agent reasoning, intent extraction, vision document analysis, scheme explanation | [`gemini_service.py`](backend/app/services/gemini_service.py) |
| 2 | **Google Search Grounding** (`google_search_retrieval`) | Real-time scheme data fetched from official government portals (india.gov.in, myscheme.gov.in) at inference time | [`discovery_agent.py`](backend/app/agents/discovery_agent.py) |
| 3 | **Google Cloud Vision API** | Document OCR — extracts text from photographs of Aadhaar cards, Ration Cards, BPL certificates | [`ocr_service.py`](backend/app/services/ocr_service.py) |
| 4 | **Google Cloud Translation API** | Bidirectional EN ↔ HI translation for scheme summaries, eligibility text, and search queries | [`language_agent.py`](backend/app/agents/language_agent.py) |
| 5 | **Google Cloud Speech-to-Text** | Voice transcription — 48kHz WebM audio, `hi-IN` / `en-IN` language codes, automatic punctuation | [`speech_service.py`](backend/app/services/speech_service.py) |
| 6 | **Google Cloud Run** | Serverless container hosting for both FastAPI backend and React/Nginx frontend | [`Dockerfile`](Dockerfile), [`backend/Dockerfile`](backend/Dockerfile) |

### Service Integration Diagram

```mermaid
graph TB
    subgraph "User Inputs"
        V[🎤 Voice] 
        D[📄 Document]
        T[⌨️ Text]
    end

    subgraph "Google Cloud Services"
        STT[Cloud Speech-to-Text\nhi-IN / en-IN]
        VIS[Cloud Vision API\nDocument OCR]
        GEM[Gemini 3.1 Flash\nCore AI Model]
        SRC[Search Grounding\ngoogle_search_retrieval]
        TRN[Cloud Translation\nEN ↔ HI]
        RUN[Cloud Run\nBackend + Frontend]
    end

    subgraph "Output"
        SCH[🏛️ Ranked Scheme Cards]
    end

    V -->|WebM audio| STT
    D -->|JPEG/PNG| VIS
    T --> GEM
    STT -->|transcript| GEM
    VIS -->|extracted text| GEM
    GEM <-->|live scheme data| SRC
    GEM -->|EN schemes| TRN
    TRN -->|HI schemes| SCH
    GEM --> SCH
    RUN -.->|hosts| GEM
```

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Google Cloud Run                         │
│                                                              │
│  ┌──────────────────────┐    ┌───────────────────────────┐  │
│  │   React Frontend     │    │    FastAPI Backend         │  │
│  │   (nginx:1.27)       │◄──►│    (Python 3.11)          │  │
│  │                      │    │                            │  │
│  │  • Zustand state     │    │  • Async routes            │  │
│  │  • React Query       │    │  • Multi-agent pipeline    │  │
│  │  • Tailwind CSS      │    │  • SQLAlchemy ORM          │  │
│  │  • Vite bundle       │    │  • slowapi rate limiting   │  │
│  └──────────────────────┘    │  • Security headers        │  │
│                              └──────────────┬──────────────┘  │
└─────────────────────────────────────────────│───────────────┘
                                              │
                    ┌─────────────────────────▼──────────────┐
                    │         Google AI Platform              │
                    │                                         │
                    │  Gemini 3.1 Flash ◄─► Search Grounding │
                    │  Cloud Vision      Cloud Speech-to-Text │
                    │  Cloud Translation                      │
                    └─────────────────────────────────────────┘
```

### Tech Stack

**Frontend**
- ⚛️ React 19 + TypeScript — strict interfaces on all components
- ⚡ Vite — code-split, tree-shaken production bundle
- 🎨 Tailwind CSS — custom design system with shimmer animations
- 🗃️ Zustand — lightweight state management
- 🔄 TanStack Query — server-state caching
- 🧪 Vitest + React Testing Library — 32 component tests

**Backend**
- 🐍 FastAPI — all routes `async def`, Pydantic v2 schemas
- 🤖 `google-genai` SDK — Gemini 3.1 Flash with Search Grounding
- 🗄️ SQLAlchemy 2.0 async — SQLite (dev) / PostgreSQL (prod)
- 🛡️ slowapi — 60 req/min rate limiting per IP
- 🧪 pytest + httpx AsyncClient — 29 API tests

---

## 🗂️ Project Structure

```
govbridge/
│
├── 📁 backend/                         FastAPI application
│   ├── 📁 app/
│   │   ├── 📁 agents/                  Multi-agent pipeline
│   │   │   ├── discovery_agent.py      Scheme search (Gemini + Search Grounding)
│   │   │   ├── explanation_agent.py    Plain-language summaries
│   │   │   ├── language_agent.py       EN↔HI translation (Cloud Translation)
│   │   │   ├── orchestrator.py         Pipeline coordinator
│   │   │   ├── profile_agent.py        User profile extraction
│   │   │   └── task_agent.py           Application step generator
│   │   │
│   │   ├── 📁 api/v1/                  REST endpoints
│   │   │   ├── schemes.py              Search, save, retrieve schemes
│   │   │   ├── upload.py               Document analysis (/api/analyze)
│   │   │   └── voice.py                Voice transcription
│   │   │
│   │   ├── 📁 core/                    Infrastructure
│   │   │   ├── config.py               Settings (env vars, never logged)
│   │   │   ├── database.py             Async SQLAlchemy session
│   │   │   ├── logging.py              Structured logging
│   │   │   └── security.py             CORS, headers, rate limiting
│   │   │
│   │   └── 📁 services/                Google Cloud integrations
│   │       ├── gemini_service.py       Gemini API + Vision + Search Grounding
│   │       ├── ocr_service.py          Cloud Vision API document OCR
│   │       └── speech_service.py       Cloud Speech-to-Text
│   │
│   ├── 📁 tests/
│   │   ├── conftest.py                 AsyncClient fixtures
│   │   └── test_main.py                29 API tests
│   │
│   ├── Dockerfile                      Multi-stage, non-root, HEALTHCHECK
│   ├── requirements.txt                All deps with inline service annotations
│   └── pytest.ini
│
├── 📁 src/                             React frontend
│   ├── 📁 components/
│   │   ├── 📁 input/
│   │   │   ├── InputBar.tsx            Main search bar (text + voice + upload)
│   │   │   ├── VoiceButton.tsx         role="switch", aria-checked, Google STT tooltip
│   │   │   └── ImageUpload.tsx         Document photograph upload
│   │   │
│   │   ├── 📁 schemes/
│   │   │   ├── SchemeCard.tsx          Individual scheme result card
│   │   │   ├── SchemeGrid.tsx          Responsive grid + skeleton states
│   │   │   └── SchemeDetail.tsx        Full scheme detail view
│   │   │
│   │   ├── 📁 profile/
│   │   │   └── ProfileDrawer.tsx       User profile form (role=dialog)
│   │   │
│   │   └── 📁 ui/
│   │       ├── SkeletonLoader.tsx      Shimmer skeleton cards (::after CSS)
│   │       └── Spinner.tsx             Animated SVG spinner
│   │
│   ├── 📁 __tests__/                   32 Vitest tests
│   │   ├── App.test.tsx
│   │   ├── SchemeCard.test.tsx
│   │   ├── SchemeGrid.test.tsx
│   │   ├── SkeletonLoader.test.tsx
│   │   ├── InputBar.test.tsx
│   │   └── ProfileDrawer.test.tsx
│   │
│   ├── 📁 pages/
│   │   └── Home.tsx                    3-modality landing page
│   │
│   └── index.css                       Shimmer + skeleton CSS keyframes
│
├── Dockerfile                          Frontend multi-stage (node → nginx)
├── nginx.conf                          SPA routing + caching headers
└── README.md
```

---

## 🔒 Security

### Security Headers (every response)

| Header | Value | Purpose |
|--------|-------|---------|
| `X-Content-Type-Options` | `nosniff` | Prevent MIME sniffing |
| `X-Frame-Options` | `DENY` | Block clickjacking |
| `X-XSS-Protection` | `1; mode=block` | Legacy XSS filter |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limit referrer leakage |
| `Permissions-Policy` | `camera=(), microphone=(self)` | Restrict browser APIs |
| `Content-Security-Policy` | `default-src 'self' https:` | Restrict resource origins |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Force HTTPS for 1 year |

### Additional Security Measures

- ✅ **CORS**: Explicit allowlist — `["http://localhost:5173", "https://govbridge-ui-*.run.app"]` — wildcard `*` never used
- ✅ **API Keys**: `GOOGLE_API_KEY` / `GEMINI_API_KEY` loaded from env only, never logged or returned in responses
- ✅ **Rate Limiting**: `slowapi` — 60 requests/minute per IP, with `429 Too Many Requests` response
- ✅ **Non-root Container**: Docker runs as `appuser:appgroup` (UID 1001)
- ✅ **File Validation**: MIME type allowlist for uploads (`image/jpeg`, `image/png`, `application/pdf` only)

---

## ♿ Accessibility

GovBridge is built to be usable by people with disabilities and low digital literacy:

| Feature | Implementation |
|---------|---------------|
| Skip link | `<a href="#main-content">Skip to main content</a>` at page top |
| Voice button state | `role="switch"` + `aria-pressed` + `aria-checked` |
| Search results | `aria-live="polite"` announces new results to screen readers |
| Skeleton loaders | `role="status"` + `aria-busy="true"` + `sr-only` text |
| Profile drawer | `role="dialog"` + `aria-modal` + `aria-labelledby` |
| Completeness bar | `role="progressbar"` + `aria-valuenow/min/max` |
| All form inputs | `<label htmlFor>` explicitly linked |
| Error states | `role="alert"` for dynamic error messages |
| Icon-only buttons | `aria-label` on every interactive element |

---

## 🧪 Testing

### Backend — 29 Tests

```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
pytest tests/test_main.py -v --tb=short
```

| Test Suite | Count | Coverage |
|------------|-------|----------|
| Health & Root | 3 | `GET /health`, `GET /`, version field |
| `/api/analyze` | 7 | JPEG, PNG, PDF success; audio/text/exe rejection; response envelope; API key failure |
| `/api/schemes/search` | 5 | Search, Hindi, validation, quota error, empty exclude |
| `/api/schemes/save` | 2 | Save, idempotency, retrieval, empty session |
| `/api/voice/transcribe` | 4 | Hindi, English, no-speech, service failure |
| Security | 2 | Headers present, CORS no-wildcard |
| Error handling | 3 | 404, missing body, API key error |
| Google Services | 3 | Model constant, search tool constant, service name |

### Frontend — 32 Tests

```bash
npm install
npm test
```

| Test File | Count | What's Tested |
|-----------|-------|---------------|
| `App.test.tsx` | 3 | Renders, skip link, heading |
| `SchemeCard.test.tsx` | 6 | Name, ministry, benefit, link href, aria-pressed, aria-label |
| `SchemeGrid.test.tsx` | 7 | 6 skeletons initial, aria-busy, cards render, count text, no-results, empty state, Load More inline skeletons |
| `SkeletonLoader.test.tsx` | 8 | role=status, aria-busy, aria-label, data-testid, sr-only, grid count, aria-live |
| `InputBar.test.tsx` | 2 | Voice role=switch aria-pressed, form submit |
| `ProfileDrawer.test.tsx` | 6 | Title, close button, dialog, form fields, isOpen=false, progressbar |

---

## 🚀 Local Development

### Prerequisites

- Python 3.11+
- Node.js 20+
- A `GOOGLE_API_KEY` from [Google AI Studio](https://aistudio.google.com)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt -r requirements-dev.txt

# Configure environment
cp .env.example .env
# Edit .env and add: GOOGLE_API_KEY=your_key_here

# Run development server
uvicorn main:app --reload --port 8000
```

API docs available at: [http://localhost:8000/docs](http://localhost:8000/docs)

### Frontend

```bash
# From project root
npm install
npm run dev
```

Open: [http://localhost:5173](http://localhost:5173)

### Docker Compose (Full Stack)

```bash
# From project root
docker compose up --build
```

---

## 📦 Deployment

Both services are deployed on **Google Cloud Run**:

```bash
# Backend
cd backend
gcloud run deploy govbridge-api \
  --source . \
  --region us-central1 \
  --set-env-vars GOOGLE_API_KEY=$GOOGLE_API_KEY \
  --allow-unauthenticated

# Frontend
gcloud run deploy govbridge-ui \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

### 🌐 Live URLs
| Service | URL |
|---------|-----|
| 🖥️ Frontend | [https://govbridge-frontend-92069572290.us-central1.run.app](https://govbridge-frontend-92069572290.us-central1.run.app) |
| ⚡ Backend API | [https://govbridge-api-92069572290.us-central1.run.app](https://govbridge-api-92069572290.us-central1.run.app) |
| 📄 API Docs (Swagger) | [https://govbridge-api-92069572290.us-central1.run.app/docs](https://govbridge-api-92069572290.us-central1.run.app/docs) |
| ❤️ Health Check | [https://govbridge-api-92069572290.us-central1.run.app/health](https://govbridge-api-92069572290.us-central1.run.app/health) |

---

## 📌 Assumptions

1. **Mobile-first usage**: Target users access GovBridge on budget Android smartphones — UI is optimized for small screens and touch interactions.

2. **Voice input format**: Audio is captured as WebM/Opus at 48kHz (Web Audio API default). The Google Cloud Speech-to-Text API handles this natively.

3. **Scheme data freshness**: Google Search Grounding fetches live data from government portals at inference time. We assume this data represents the most currently active version of each scheme.

4. **Language scope**: Hindi (`hi-IN`) and English (`en-IN`) cover the majority of GovBridge's target demographic. Additional Indian language support can be added via the `language_code` parameter.

5. **Document types**: Aadhaar cards, Ration Cards, BPL certificates, and Caste certificates are the primary document types. The OCR pipeline handles any document where text is visible and unobstructed.

6. **Database**: SQLite is used for local development. Google Cloud AlloyDB / PostgreSQL is the production target (configured via `DATABASE_URL` environment variable).

7. **Authentication**: The current version uses session IDs (stored client-side) rather than user accounts — avoiding friction for low-literacy users who may not have email addresses.

8. **Scheme confidence scoring**: The `confidence_score` (0.0–1.0) on each scheme card is generated by the AI model based on how well the scheme matches the user's profile. It is an AI estimate, not a government eligibility determination.

---

## 🤝 Contributing

```bash
git clone https://github.com/YOUR_USERNAME/govbridge.git
cd govbridge

# Backend tests
cd backend && pytest tests/ -v

# Frontend tests  
npm test

# Type checking
npm run tsc --noEmit
cd backend && mypy app/
```

---

<div align="center">

**Built for the Google Hackathon 2026**

Made with ❤️ to help every Indian citizen access the welfare they deserve.

*"Technology should serve those who need it most."*

</div>
