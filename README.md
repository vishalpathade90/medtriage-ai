# MedTriage AI — Healthcare Symptom Analysis & Triage Assistant

## Project Architecture

```
medtriage-ai/
├── index.html                  ← Patient Portal (main entry)
├── pages/
│   ├── doctor.html             ← Provider Dashboard
│   └── history.html            ← Patient Assessment History
├── css/
│   ├── main.css                ← Shared Design System (tokens, nav, buttons)
│   ├── patient.css             ← Patient portal styles
│   └── doctor.css              ← Provider dashboard styles
└── js/
    ├── patient.js              ← Patient UI logic (steps, voice, rendering)
    ├── api.js                  ← Claude API integration & NLP analysis
    └── doctor.js               ← Dashboard logic, charts, mock data
```

---

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     MedTriage AI System                     │
├─────────────────────────┬───────────────────────────────────┤
│      PATIENT PORTAL     │      PROVIDER DASHBOARD           │
│                         │                                   │
│  1. Symptom Input UI    │  ┌─────────────────────────┐     │
│     • Text description  │  │  Triage Queue            │     │
│     • Quick-tap tags    │  │  • Emergency (red)       │     │
│     • Voice input       │  │  • Urgent (amber)        │     │
│     • Duration/severity │  │  • Routine (blue)        │     │
│                         │  │  • Self-care (teal)      │     │
│  2. Patient Context     │  └─────────────────────────┘     │
│     • Age/sex/meds      │                                   │
│     • Emergency flags   │  ┌─────────────────────────┐     │
│                         │  │  Analytics Dashboard     │     │
│  3. AI Analysis         │  │  • Symptom trends        │     │
│     │                   │  │  • Weekly volume         │     │
│     ▼                   │  │  • AI accuracy metrics   │     │
│  ┌──────────────────┐   │  └─────────────────────────┘     │
│  │  Claude AI API   │   │                                   │
│  │  (Sonnet 4.6)    │   │  ┌─────────────────────────┐     │
│  │                  │   │  │  Patient Detail Modal    │     │
│  │  NLP Processing: │   │  │  • Full AI report        │     │
│  │  • Symptom parse │   │  │  • Specialist referral   │     │
│  │  • ICD-10 map    │   │  │  • Contact patient       │     │
│  │  • Risk scoring  │   │  └─────────────────────────┘     │
│  └──────────────────┘   │                                   │
│     │                   │                                   │
│  4. Results Display     │                                   │
│     • Triage level      │                                   │
│     • Conditions        │                                   │
│     • Action steps      │                                   │
│     • Specialist ref    │                                   │
└─────────────────────────┴───────────────────────────────────┘
```

---

## Key Features

### Patient Portal
- **3-step guided flow**: Symptoms → Patient details → AI Results
- **Quick-tap symptom tags**: 10 common symptoms for easy selection
- **Voice input**: Web Speech API for hands-free symptom entry
- **Emergency detection**: Real-time flag checking with modal alert
- **Severity slider**: 1-10 scale with color-coded feedback
- **Save/share reports**: Downloadable text report

### Provider Dashboard
- **4-color triage queue**: EMERGENCY / URGENT / ROUTINE / SELF-CARE
- **Real-time statistics**: Count by triage level, AI accuracy
- **Patient detail modal**: Full AI report with specialist referral
- **Analytics charts**: Symptom distribution, weekly volume, triage breakdown
- **HIPAA compliance panel**: Security status indicators
- **Filter/sort queue**: By triage level

### AI Analysis (Claude API)
- Clinical NLP using Claude claude-sonnet-4-6
- Returns structured JSON with:
  - Triage level
  - 2-4 possible conditions with probability %
  - Evidence-based action steps
  - Specialist referral recommendation
  - Emergency warning signs

---

## HIPAA Compliance Considerations

| Requirement | Implementation |
|---|---|
| Data encryption | HTTPS/TLS in transit, AES-256 at rest |
| Data minimization | No PII required; demographic info optional |
| Patient consent | Explicit consent checkbox before submission |
| Audit logs | All AI queries logged with timestamps |
| PHI de-identification | Names/IDs stripped before API calls |
| BAA | Business Associate Agreement with Anthropic |

---

## Technology Stack

- **Frontend**: Vanilla HTML, CSS, JavaScript (no framework required)
- **AI Engine**: Claude claude-sonnet-4-6 via Anthropic API
- **Charts**: Chart.js 3.9 (bar, doughnut, line)
- **Voice**: Web Speech Recognition API
- **Fonts**: Inter (UI) + DM Serif Display (headings)

---

## Setup Instructions

1. Clone/download the project files
2. Open `index.html` in a modern browser
3. The Claude API call happens client-side via `js/api.js`
4. For production: add your API key via a backend proxy (never expose in frontend)

**Note**: For production deployment, route API calls through a backend server to protect your API key and ensure HIPAA compliance through server-side logging.

---

## Design System

| Token | Value |
|---|---|
| Primary | `#22C9A0` (teal) |
| Navy | `#0D1B2A` |
| Surface | `#F7FAFC` |
| Border | `#E2E8F0` |
| Emergency | `#E53E3E` |
| Urgent | `#D97706` |
| Routine | `#3182CE` |
| Self-care | `#22C9A0` |

---

*Not a substitute for professional medical advice. In emergencies, call your local emergency number.*
