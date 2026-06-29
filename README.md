# NANNY — A Multi-Agent AI Babycare Companion for New Mothers 👶

NANNY is a privacy-first AI-powered babycare companion designed for new mothers navigating the first year of raising a newborn.

Built from real motherhood experience, NANNY helps parents track growth, feeding, sleep, diaper changes, nutrition, vaccination, illness history, and clinical records — while using a multi-agent AI system to provide contextual insights, reminders, and safety guidance.

---

# Why I Built This

I am a mother of a 10-month-old baby.

Over the past months, I realized that modern parenting is no longer just instinct. Scientific parenting requires constant learning, tracking, and decision-making.

Every day, I found myself asking:

* Is my baby drinking enough milk?
* Is this poop color normal?
* Why is my baby waking up every 2 hours?
* Is this fever normal after vaccination?
* Is my baby growing at the right pace?
* Is this food safe for my baby’s age?

I used Google and AI constantly as my parenting assistant.

But I still had to manually manage:

* feeding logs
* sleep records
* diaper history
* growth charts
* food reactions
* vaccine schedules
* illness history
* clinic attachments

And like many mothers, I experienced “mom brain” after giving birth — memory became fragmented and it became difficult to remember everything.

That was when I realized:

I didn’t need another tracker.

I needed an intelligent companion.

That’s why I built NANNY.

---

# Core Features

## 👶 Baby Profile

* Baby name
* Gender
* Date of birth
* Birth weight
* Birth height
* Exact age calculation (years / months / days)

---

## 📈 Growth Tracking

Track:

* Weight
* Height
* Head circumference

Visualized with growth charts over time.

---

## 💤 Routine Tracker

Track:

* Sleep logs
* Feeding logs
* Diaper logs

Supports:

* direct breastfeeding
* bottle feeding
* wet diaper
* dirty diaper
* stool notes

Includes a unified daily timeline.

---

## 🥦 Nutrition & Solid Food Tracker

Track:

* food introduction
* baby reactions
* food diversity

Includes:

* WHO-inspired food guidance
* practical food conversion examples
* food safety rules by age

---

## 💉 Vaccination & Health Tracker

Track:

* vaccination records
* fever reactions
* follow-up schedules
* illness history
* clinic visits
* clinical attachments

Supports:

* overdue vaccines
* upcoming vaccines
* completed vaccines

---

## 💾 Backup & Restore

Supports:

* export all data to JSON
* import from JSON
* full local reset

---

# AI System Architecture

NANNY uses an explicit multi-agent architecture.

```text
OrchestratorAgent
├── NutritionAgent
├── RoutineAgent
├── GrowthAgent
├── HealthAgent
└── SafetyGuardAgent
```

---

## OrchestratorAgent

Routes all user queries based on intent.

Examples:

* sleep questions
* feeding questions
* growth concerns
* vaccination questions
* food safety questions

Supports multi-agent collaboration.

---

## Specialized Agents

### NutritionAgent

Handles:

* food logs
* food reactions
* food diversity
* food safety

---

### RoutineAgent

Handles:

* sleep patterns
* feeding patterns
* diaper patterns

---

### GrowthAgent

Handles:

* weight trends
* height trends
* head circumference trends

---

### HealthAgent

Handles:

* vaccines
* illness history
* clinic notes
* follow-up visits

---

### SafetyGuardAgent

Final safety layer.

Responsibilities:

* detects unsafe food suggestions
* prevents medical overconfidence
* injects pediatric disclaimers

---

# AI Features

## Quick AI Log

Natural language logging.

Example:

```text
Bé bú 150ml lúc 8h rồi ngủ lúc 8h30
```

Automatically extracts structured records and saves them.

---

## Cross-Agent Reasoning

Example:

```text
Bé ăn ít và ngủ kém 2 hôm nay
```

Triggers:

```text
Orchestrator → NutritionAgent → RoutineAgent → SafetyGuardAgent
```

---

## Food Safety Guard

Example:

```text
Bé 8 tháng ăn mật ong được không?
```

AI detects age-sensitive risks and warns accordingly.

---

# Tech Stack

Frontend:

* React
* Vite
* TypeScript
* TailwindCSS
* Recharts
* Lucide React

AI:

* Gemini API
* Structured extraction
* Multi-agent orchestration

Storage:

* LocalStorage (privacy-first)

Implementation note:

* UI icons use Lucide React. The remaining SVG paths inside the growth module are chart-rendering primitives, not custom handwritten icons.

---

# Kaggle Capstone Concepts Demonstrated

This project demonstrates:

✅ Multi-agent systems
✅ Orchestrator architecture
✅ Tool calling
✅ Agent specialization
✅ Structured output extraction
✅ Safety guardrails
✅ Privacy-first design
✅ Spec-driven modular architecture

---

# Local Setup

Clone:

```bash
git clone https://github.com/YOUR_USERNAME/nanny-ai.git
cd nanny-ai
```

Install:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Then open `.env` and add your own Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Important:

* Do not commit or submit your real `.env` file.
* Only submit `.env.example`.
* Each reviewer or user should create their own `.env` locally and paste their own API key.
* If no API key is provided, NANNY can still run in offline/mock agent mode.

Run:

```bash
npm run dev
```

Build:

```bash
npm run build
```

---

# Privacy & Safety

NANNY is designed as a local-first babycare companion.

All babycare records remain stored locally unless the user explicitly chooses AI analysis.

Important:

NANNY does NOT diagnose diseases.
NANNY does NOT replace pediatric consultation.
NANNY provides educational support only.

---

# Demo

Live demo:
Coming soon

Video demo:
Coming soon

Deployment note:

This project currently uses an Express API server for Gemini endpoints. For production deployment, use a Node-compatible host or convert `/api/chat` and `/api/quick-log` to serverless functions.

---

Built with love, exhaustion, and real motherhood experience 🤍
