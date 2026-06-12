# Synapse Health — Full-Stack Medical Triage PWA

## Background & Current State

The workspace currently contains **4 static HTML mockups** (welcome/language selection, symptom body mapping, adaptive questions, triage summary review) plus a design system document (`synapse_health.md`). These are standalone files using TailwindCSS CDN with no interactivity, state management, or backend.

**Goal:** Transform these static mockups into a fully functional, production-grade PWA with a Python backend, achieving all three pillars:
1. **PWA Interface** — Interactive SVG body map, Zustand state, voice input
2. **AI Triage Engine** — Rule tree + LLM fallback with NER scrubbing
3. **Interoperability** — FHIR R4 mapping, EMR mock, Redis sessions

---

## User Review Required

> [!IMPORTANT]
> **Technology Stack Confirmation**: The plan uses **Vite + React** for the frontend (Zustand requires a React-compatible framework) and **FastAPI (Python)** for the backend. The existing Tailwind design tokens will be preserved exactly.

> [!WARNING]
> **LLM Integration**: The LLM fallback layer requires an API key (OpenAI/Gemini). The plan implements a **mock LLM endpoint** by default so the system works out of the box. You can swap in a real LLM key later.

> [!IMPORTANT]
> **Redis Requirement**: Redis is used for session management. The plan includes a **fallback in-memory store** so the backend runs without Redis installed, but Redis is recommended for production.

---

## Architecture Overview

```mermaid
graph TB
    subgraph "Frontend — Vite + React PWA"
        A["Welcome & Language Selection"] --> B["Interactive SVG Body Map"]
        B --> C["5-Question Adaptive Flow"]
        C --> D["Triage Summary & FHIR Preview"]
        E["Zustand State Store"] -.->|persisted to localStorage| A
        F["Web Speech API"] -.-> C
        G["Whisper Fallback"] -.-> C
    end

    subgraph "Backend — FastAPI (Python)"
        H["POST /api/triage"] --> I{"Rule Tree Engine"}
        I -->|"clear match"| J["Return Triage Result"]
        I -->|"ambiguous"| K["LLM Fallback"]
        K --> L["NER Scrubber"] --> M["External LLM Call"]
        M --> J
        N["POST /api/fhir/submit"] --> O["FHIR R4 Mapper"]
        O --> P["EMR Mock Endpoint"]
        Q["Redis Session Store"]
    end

    D -->|"POST JSON"| H
    D -->|"Submit FHIR"| N
```

---

## Proposed Changes

### Component 1: Project Scaffolding & PWA Setup

#### [NEW] `frontend/` — Vite + React application

- Initialize with `npx -y create-vite@latest ./ --template react`
- Install dependencies: `zustand`, `zustand/middleware` (persist), TailwindCSS v3
- Configure PWA manifest (`manifest.json`) with Synapse Health branding
- Add service worker for offline caching and session resilience
- Port all existing design tokens from the Tailwind config into `tailwind.config.js`

#### [NEW] `backend/` — FastAPI Python application

- `main.py` — FastAPI app with CORS, Redis connection, route mounting
- `requirements.txt` — fastapi, uvicorn, redis, pydantic, spacy (for NER)

---

### Component 2: Interactive SVG Body Map

#### [NEW] `frontend/src/components/BodyMap.jsx`

A fully interactive SVG human figure with **18 tappable anatomical regions**:

| Region Group | Zones |
|---|---|
| **Head** | Head/Skull, Face, Neck |
| **Torso Front** | Chest (Left/Right), Upper Abdomen, Lower Abdomen |
| **Torso Back** | Upper Back, Lower Back |
| **Arms** | Left Shoulder, Right Shoulder, Left Arm, Right Arm |
| **Legs** | Left Hip, Right Hip, Left Leg, Right Leg |

**Implementation Details:**
- Pure SVG `<path>` elements for each region — no raster images
- Front/Back toggle (already present in mockup design)
- Tap-to-select with visual feedback: selected region fills with `primary-container` color + pulse animation
- Multi-select support (patients often have symptoms in multiple regions)
- Each region emits a standardized `regionId` → Zustand store
- Touch-optimized: minimum 48×48dp hit areas per accessibility requirement

---

### Component 3: Zustand State Machine — 5-Question Adaptive Flow

#### [NEW] `frontend/src/store/triageStore.js`

```
State Shape:
{
  language: 'en' | 'hi' | 'te',
  currentStep: 0..5,
  answers: {
    bodyRegions: ['chest', 'abdomen'],   // Step 1: Body Map
    painType: 'sharp',                    // Step 2: Pain descriptor
    severity: 8,                          // Step 3: Severity (1-10)
    duration: '45min+',                   // Step 4: Duration
    additionalNotes: '...',              // Step 5: Voice/text notes
  },
  voiceTranscript: '',
  triageResult: null,
  fhirPayload: null,
  sessionId: 'uuid',
  status: 'in_progress' | 'submitted'
}
```

**Key Features:**
- **`persist` middleware** — Saves to `localStorage` after every state change → connection-drop resilient
- **Deterministic step transitions** — `nextStep()` / `prevStep()` with validation guards
- **Adaptive branching** — If `painType === 'burning'` AND `bodyRegion.includes('chest')`, inject an emergency flag question before Step 4
- **Session recovery** — On page load, check `localStorage` for incomplete sessions and offer to resume

#### [NEW] `frontend/src/pages/WelcomePage.jsx`
- Port from `welcome_language_selection.html`
- Language selection updates `triageStore.language`
- "Start Assessment" navigates to body map

#### [NEW] `frontend/src/pages/BodyMapPage.jsx`
- Port from `Symptoms_mapping.html`
- Integrates `<BodyMap />` SVG component
- Writes selected regions to `triageStore.answers.bodyRegions`

#### [NEW] `frontend/src/pages/QuestionsPage.jsx`
- Port from `Adaptive_questions.html`
- Renders Steps 2–5 dynamically from question config
- Integrates voice input hub

#### [NEW] `frontend/src/pages/SummaryPage.jsx`
- Port from `triage_summary_review.html`
- Displays triage result + FHIR preview
- Submit button sends FHIR payload to backend

---

### Component 4: Vernacular Voice Support

#### [NEW] `frontend/src/hooks/useVoiceInput.js`

**Primary: Web Speech API**
- Uses `webkitSpeechRecognition` / `SpeechRecognition`
- Configures `lang` property from `triageStore.language`:
  - `en-IN` for English
  - `hi-IN` for Hindi
  - `te-IN` for Telugu
- Real-time transcript display with interim results
- Auto-stop after 5s silence

**Fallback: Whisper Integration**
- If Web Speech API fails (unsupported browser, noisy audio, low confidence):
  1. Record audio via `MediaRecorder` API → Blob
  2. POST the audio Blob to `POST /api/voice/transcribe`
  3. Backend forwards to Whisper API (or mock)
  4. Return transcript → store

```
Detection Logic:
  if (speechRecognition.confidence < 0.6 || speechRecognition.error) {
    → trigger Whisper fallback
  }
```

#### [NEW] `backend/routes/voice.py`
- `POST /api/voice/transcribe` — Accepts audio file, returns transcript
- Mock implementation returns a simulated transcript for demo

---

### Component 5: Dual-Layer AI Triage Engine

#### [NEW] `backend/engine/rule_tree.py` — Baseline Rule Tree

A fast, deterministic decision tree for the **20 most common presentations**:

```python
RULES = {
    ("chest", "sharp", 7+):     {"specialty": "Cardiology", "priority": "urgent"},
    ("chest", "burning", *):    {"specialty": "Gastroenterology", "priority": "moderate"},
    ("head", "sharp", 8+):     {"specialty": "Neurology", "priority": "urgent"},
    ("abdomen", "dull", *):     {"specialty": "Gastroenterology", "priority": "routine"},
    ("leg", "burning", *):      {"specialty": "Orthopedics", "priority": "routine"},
    # ... 15 more rules
}
```

- Input: `(bodyRegion, painType, severity)` tuple
- Output: `{specialty, priority, confidence, matched_rule}`
- Latency target: **<5ms** (pure Python dict lookups)
- Returns `None` if no rule matches → triggers LLM fallback

#### [NEW] `backend/engine/llm_fallback.py` — LLM Wrapper

- Activated when rule tree returns `None` (ambiguous/multi-system presentations)
- Constructs a structured medical prompt with the patient's answers
- **NER Scrubber runs BEFORE any data leaves the server**
- Mock implementation: returns a plausible triage result based on keyword matching
- Real implementation: calls OpenAI/Gemini API with the scrubbed prompt

#### [NEW] `backend/engine/ner_scrubber.py` — Data Privacy Filter

Uses **spaCy** NER to strip PII before LLM calls:

| Entity Type | Action |
|---|---|
| `PERSON` | Replace with `[PATIENT]` |
| `GPE` (locations) | Replace with `[LOCATION]` |
| `DATE` | Replace with `[DATE]` |
| `PHONE` | Replace with `[PHONE]` |
| `EMAIL` | Replace with `[EMAIL]` |
| `AADHAAR` (regex) | Replace with `[ID_REDACTED]` |
| `ABHA_ID` (regex) | Replace with `[HEALTH_ID]` |

- Uses `en_core_web_sm` spaCy model (14MB, fast)
- Custom regex patterns for Indian identifiers (Aadhaar, ABHA)
- Returns scrubbed text + a redaction log

#### [NEW] `backend/routes/triage.py`
- `POST /api/triage` — Orchestrates: Rule Tree → (optional) NER Scrub → (optional) LLM Fallback
- Returns `{specialty, priority, confidence, reasoning}`

---

### Component 6: FHIR R4 Interoperability

#### [NEW] `backend/fhir/mapper.py` — FHIR QuestionnaireResponse Builder

Transforms triage JSON into **HL7 FHIR R4 QuestionnaireResponse**:

```json
{
  "resourceType": "QuestionnaireResponse",
  "status": "completed",
  "authored": "2026-04-08T17:00:00+05:30",
  "questionnaire": "Questionnaire/synapse-triage-v1",
  "subject": { "reference": "Patient/anonymous" },
  "item": [
    {
      "linkId": "1.1",
      "text": "Location of discomfort",
      "answer": [{ "valueCoding": { "system": "http://snomed.info/sct", "code": "51185008", "display": "Chest" } }]
    },
    {
      "linkId": "1.2",
      "text": "Type of pain",
      "answer": [{ "valueString": "Sharp / Stabbing" }]
    },
    {
      "linkId": "1.3",
      "text": "Severity (1-10)",
      "answer": [{ "valueInteger": 8 }]
    },
    {
      "linkId": "1.4",
      "text": "Duration",
      "answer": [{ "valueString": "45+ minutes" }]
    },
    {
      "linkId": "1.5",
      "text": "Additional notes",
      "answer": [{ "valueString": "Radiating to left arm" }]
    }
  ]
}
```

**Key mapping decisions:**
- Body regions → SNOMED CT codes for anatomical locations
- Uses `valueCoding` for structured answers, `valueString` for free text
- Patient reference is anonymized (`Patient/anonymous`) — real ID only added by the EMR

#### [NEW] `backend/fhir/snomed_map.py`
- Maps body region IDs to SNOMED CT codes
- e.g., `chest` → `51185008` (Thoracic structure)

---

### Component 7: EMR Mock Integration

#### [NEW] `backend/routes/emr_mock.py`

A secure mock endpoint simulating an ABDM-compliant EMR system:

- `POST /api/emr/submit` — Accepts FHIR R4 payload
- **Authentication**: Bearer token validation (simulated)
- **Validation**: Confirms payload is valid FHIR QuestionnaireResponse
- **Response**: Returns mock EMR confirmation with case ID
- Logs submissions to an in-memory store for demo purposes

```
Flow:
  Frontend → POST /api/fhir/submit → FHIR Mapper → POST /api/emr/submit
                                                      ↓
                                              Validates FHIR payload
                                              Returns: { caseId, status, hospital }
```

---

### Component 8: Redis Session Management

#### [NEW] `backend/session/manager.py`

- Creates a session on first `POST /api/triage` call
- Stores: `session_id`, `step`, `answers`, `timestamp`, `language`
- TTL: 30 minutes (auto-expire incomplete sessions)
- **Fallback**: In-memory dict if Redis is unavailable
- Target: **<200ms** for full request cycle (session read + triage + session write)

#### [NEW] `backend/session/redis_config.py`
- Redis connection factory with connection pooling
- Health check endpoint: `GET /api/health`

---

## File Structure

```
AIGhtn/
├── frontend/
│   ├── public/
│   │   ├── manifest.json          # PWA manifest
│   │   ├── sw.js                  # Service worker
│   │   └── icons/                 # PWA icons
│   ├── src/
│   │   ├── main.jsx               # App entry
│   │   ├── App.jsx                # Router + layout
│   │   ├── index.css              # Global styles + Tailwind
│   │   ├── store/
│   │   │   └── triageStore.js     # Zustand state machine
│   │   ├── components/
│   │   │   ├── BodyMap.jsx        # Interactive SVG body map
│   │   │   ├── Header.jsx         # Top app bar
│   │   │   ├── BottomNav.jsx      # Bottom navigation
│   │   │   ├── VoiceInput.jsx     # Voice input hub
│   │   │   ├── QuestionCard.jsx   # Symptom selection card
│   │   │   └── FhirPreview.jsx    # FHIR JSON preview
│   │   ├── hooks/
│   │   │   └── useVoiceInput.js   # Web Speech + Whisper hook
│   │   ├── pages/
│   │   │   ├── WelcomePage.jsx    # Language selection
│   │   │   ├── BodyMapPage.jsx    # Symptom body map
│   │   │   ├── QuestionsPage.jsx  # Adaptive 5-step flow
│   │   │   └── SummaryPage.jsx    # Triage summary + FHIR
│   │   └── utils/
│   │       └── api.js             # Backend API client
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── main.py                    # FastAPI app entry
│   ├── requirements.txt
│   ├── engine/
│   │   ├── rule_tree.py           # Deterministic triage rules
│   │   ├── llm_fallback.py        # LLM wrapper
│   │   └── ner_scrubber.py        # PII stripping (spaCy)
│   ├── fhir/
│   │   ├── mapper.py              # FHIR R4 builder
│   │   └── snomed_map.py          # Body region → SNOMED CT
│   ├── routes/
│   │   ├── triage.py              # POST /api/triage
│   │   ├── voice.py               # POST /api/voice/transcribe
│   │   └── emr_mock.py            # POST /api/emr/submit
│   └── session/
│       ├── manager.py             # Session CRUD
│       └── redis_config.py        # Redis connection
│
├── synapse_health.md              # (existing) Design system doc
└── *.html / *.png                 # (existing) Original mockups (preserved)
```

---

## Open Questions

> [!IMPORTANT]
> 1. **LLM Provider**: Which LLM provider do you want for the fallback — **OpenAI**, **Google Gemini**, or keep it **mock-only** for now?

> [!IMPORTANT]
> 2. **Redis Installation**: Do you have Redis installed locally, or should I use the **in-memory fallback** only? (Redis can be added later)

> [!NOTE]
> 3. **spaCy Model**: The NER scrubber uses `en_core_web_sm` (14MB download). Should I install it during setup, or use a **regex-only** lightweight scrubber instead?

> [!NOTE]
> 4. **Existing HTML files**: The original 4 HTML mockups and PNGs will be **preserved** in the root directory. The new React app will be in `frontend/`. Is that acceptable?

---

## Verification Plan

### Automated Tests

1. **Frontend**:
   - Open PWA in browser → verify all 4 pages render correctly
   - Test body map tap interactions (region selection/deselection)
   - Test Zustand persistence: fill 3 steps → refresh page → verify data restored
   - Test voice button activation (Web Speech API in Chrome)

2. **Backend**:
   - `POST /api/triage` with clear symptoms → verify rule tree returns <5ms
   - `POST /api/triage` with ambiguous symptoms → verify LLM fallback activates
   - `POST /api/fhir/submit` → verify valid FHIR R4 QuestionnaireResponse output
   - `POST /api/emr/submit` → verify mock EMR returns case ID
   - NER test: send text with "Rahul Sharma from Mumbai" → verify scrubbed to "[PATIENT] from [LOCATION]"
   - `GET /api/health` → verify Redis/session connectivity

3. **End-to-End**:
   - Complete full triage flow: Welcome → Body Map → Questions → Summary → Submit
   - Verify FHIR payload preview matches submitted data
   - Verify latency: full round-trip < 200ms

### Manual Verification
- Visual review of all pages matching existing design mockups
- Test PWA install prompt on mobile Chrome
- Test offline behavior (service worker caching)
