# NANNY - Multi-Agent AI Babycare Companion

NANNY is a privacy-first babycare companion for new mothers during the first year of caring for a baby. It combines practical tracking tools with a multi-agent AI assistant that can reason across growth, sleep, feeding, diapers, nutrition, vaccination, illness history, and clinical notes.

## Problem Statement

New mothers often manage many small but important signals at the same time: milk intake, sleep windows, diaper changes, stool color, growth measurements, food reactions, vaccine dates, fever episodes, and medical attachments. These records are fragmented across memory, notebooks, chat messages, photos, and search history.

The result is stressful decision-making at exactly the time when parents are tired, sleep-deprived, and trying to learn scientific babycare quickly.

NANNY addresses this problem by turning everyday babycare records into a local-first, AI-assisted companion that helps parents track, review, and ask contextual questions without replacing pediatric care.

## Real Motherhood Motivation

This project comes from real motherhood experience with a 10-month-old baby.

Every day raised practical questions:

- Is my baby drinking enough milk?
- Is this stool color normal?
- Why is my baby waking up every two hours?
- Is fever after vaccination expected?
- Is my baby growing within a healthy range?
- Is this food safe for my baby's age?

The insight behind NANNY is simple: mothers do not only need another tracker. They need an intelligent companion that can remember the details, connect the signals, and respond safely.

## Solution Overview

NANNY provides a React application for recording babycare data locally, plus an Express API layer for Gemini-powered analysis when an API key is configured. The AI system uses an explicit orchestrator-agent pattern:

- `OrchestratorAgent` classifies the user question and chooses relevant specialist agents.
- Specialist agents analyze one domain at a time: growth, routine, nutrition, health, and development.
- Tool functions convert stored records into compact summaries that agents can use consistently.
- `SafetyGuardAgent` audits the final answer and appends medical safety guidance.
- If Gemini is unavailable, deterministic offline logic keeps the app usable for demos and local testing.

## Architecture

```mermaid
flowchart TD
    User --> UI
    UI --> OrchestratorAgent
    OrchestratorAgent --> NutritionAgent
    OrchestratorAgent --> RoutineAgent
    OrchestratorAgent --> GrowthAgent
    OrchestratorAgent --> HealthAgent
    NutritionAgent --> ToolLayer
    RoutineAgent --> ToolLayer
    GrowthAgent --> ToolLayer
    HealthAgent --> ToolLayer
    ToolLayer --> LocalStorage
    OrchestratorAgent --> SafetyGuardAgent
    SafetyGuardAgent --> User
```

## Core Features

- Baby profile: name, gender, date of birth, birth weight, birth height, and exact age calculation.
- Growth tracking: weight, height, head circumference, and growth chart visualization.
- Routine tracking: sleep, milk feeding, solid feeding, wet diapers, dirty diapers, stool color, and stool notes.
- Nutrition tracking: food introduction, food group diversity, food reactions, and age-sensitive food safety checks.
- Vaccination and health tracking: vaccine records, fever reactions, illness history, clinic visits, medication notes, and attachments.
- Quick AI Log: natural-language logging such as "Baby drank 150ml at 8am and slept at 8:30am".
- Backup and restore: export JSON, import JSON, and local reset.
- Offline/mock agent mode: supports review and demos even without a Gemini key.

## AI Agents

| Agent | Responsibility |
| --- | --- |
| `OrchestratorAgent` | Routes user questions to one or more specialist agents and coordinates cross-agent responses. |
| `GrowthAgent` | Reviews weight, height, head circumference, and WHO-style growth guidance. |
| `RoutineAgent` | Reviews sleep, feeding, diaper patterns, stool signals, and daily routine structure. |
| `NutritionAgent` | Reviews food introduction, food diversity, allergy signals, and age-sensitive food safety. |
| `HealthAgent` | Reviews vaccination records, illness history, clinical notes, and fever guidance. |
| `SafetyGuardAgent` | Adds the final medical safety layer and prevents overconfident pediatric claims. |

## Course Concepts Demonstrated

- Multi-agent systems
- Tool calling
- Agent skills
- Security guardrails
- Deployability

## Tech Stack

- Frontend: React, Vite, TypeScript, TailwindCSS
- Charts: Recharts
- Icons: Lucide React
- AI: Gemini API via `@google/genai`
- API server: Express
- Storage: Browser LocalStorage

Implementation note: UI icons use Lucide React. SVG paths that remain in the growth chart module are chart-rendering primitives, not handwritten UI icons.

## Privacy-First Design

NANNY is local-first. Babycare records are stored in the user's browser through LocalStorage. If the browser is closed and reopened on the same device/browser profile, the data remains available unless the user clears browser storage, uses private browsing, or resets the app.

When Gemini analysis is enabled, only the context required for the current AI request is sent to the configured Gemini endpoint. The app does not require a hosted database for personal babycare records.

## Environment Variables

Create a local `.env` file from `.env.example` and set:

```env
GEMINI_API_KEY=
```

Important:

- Do not commit `.env`.
- Commit `.env.example` only.
- Each reviewer or user should provide their own Gemini API key.
- If no key is provided, NANNY still works in offline/mock agent mode.

## Local Setup

```bash
git clone https://github.com/hangluongdatascience/nanny-ai.git
cd nanny-ai
npm install
cp .env.example .env
npm run dev
```

The local app runs through the Express server defined in `server.ts`.

## Build

```bash
npm run build
```

This builds the Vite frontend and bundles the Express server into `dist/server.cjs`.

## Deployment Note

This project currently uses an Express API server for Gemini endpoints. For production deployment, use a Node-compatible host or convert `/api/chat` and `/api/quick-log` to serverless functions.

## Safety Disclaimer

NANNY does not diagnose disease, prescribe medication, or replace pediatric consultation. It provides educational support and organization for parents. Parents should contact a pediatrician or local emergency service for urgent symptoms, persistent fever, breathing difficulty, dehydration, severe allergic reactions, or any concerning change in the baby's condition.

## Demo

Live Demo: Coming soon

Video Demo: Coming soon

## License

For Kaggle AI Agents Capstone review and educational demonstration.
