# Solar Fault Detection and Response: n8n, RAG, 3D Dashboard

A demo system that watches 24 solar panels, flags underperforming ones, suggests a likely cause with AI, and sends a job to a technician only after a person approves it.

> **Simulated data.** All panel readings come from a browser simulator. This is a demo project, not a client deployment or a hardware integration.

## Features

- Live 2D and 3D view of the panel array
- Fault detection against the array median, ignoring cloud and night conditions
- AI cause, action and severity, with a fallback text if the AI call fails
- Repair steps retrieved from a maintenance guide (RAG), with the source section
- Human approval before a technician is messaged on Telegram
- Manual Assistant that answers from the guide or says it does not know
- Error alert workflow

## Architecture

```mermaid
flowchart LR
  SIM[Browser simulator] -->|/api/readings| WF1[n8n WF1 Readings]
  WF1 --> DB[(Supabase)]
  WF1 -->|new fault| AI[Gemini + manual search]
  WF1 --> TG[Telegram]
  UI[Next.js dashboard] -->|/api/state every 3s| DB
  UI -->|/api/approve| WF2[n8n WF2 Approval]
  WF2 --> DB
  WF2 -->|approved| TG
  UI -->|/api/ask| WF5[n8n WF5 Ask]
  WF5 --> DB
  WF5 --> AI
  WF4[n8n WF4 Ingest] -->|maintenance guide| DB
```

## Stack

Next.js, TypeScript, Tailwind, React Three Fiber, n8n (Docker), Supabase (Postgres + pgvector), Gemini API, Telegram Bot.

## How detection works

For each set of 24 readings, `ratio = watts / median`. A panel below 0.7 for 3 readings in a row is a fault. If the median is under 80 W (cloud or night), no fault check runs. One incident is created when a fault starts. Rejecting it does not create another while the panel stays low.

## Setup

You need Node.js 22 or later, Docker, a Supabase project, a Gemini API key and a Telegram bot.

### 1. Clone and install

```bash
git clone https://github.com/samithasudesh011-creator/solar-fault-response.git
cd solar-fault-response
npm install
```

### 2. Database

In the Supabase SQL editor, run the SQL from section 4 and then section 6b of [SOLAR_PROJECT_PLAN.md](SOLAR_PROJECT_PLAN.md).

### 3. n8n

```bash
docker run -d --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

Open http://localhost:5678, then:

1. Import the five files in `n8n/`.
2. Add your own credentials (webhook header auth `x-api-key`, Supabase, Gemini, Telegram) and select them in the nodes.
3. Check each `Config` node, and replace `PUT_CHAT_ID_HERE` with your Telegram chat ID.
4. Set WF3 as the error workflow in the WF1 and WF2 settings.
5. Publish the workflows.
6. Run WF4 once with `docs/maintenance-guide.md`.

### 4. Environment

Create `.env.local` (never commit it):

```
N8N_READINGS_URL=   # WF1 production webhook URL
N8N_APPROVE_URL=    # WF2 production webhook URL
N8N_ASK_URL=        # WF5 production webhook URL
N8N_SECRET=         # same value as the x-api-key header credential
SUPABASE_URL=
SUPABASE_SERVICE_KEY=
```

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000.

## Try it

1. Click **Normal**, then **Dead panel**. A panel turns red and an incident appears.
2. Click **Approve**. The technician gets the job with repair steps.
3. Click **Mark repaired**. The panel turns green.
4. Click **Cloud**. No false alarm is raised.
5. Open **Manual Assistant** and ask about shade or dust.

## Screenshots

![Overview with a fault](docs/screenshots/dashboard.png)
![Incident with repair steps](docs/screenshots/incident.png)
![Manual Assistant](docs/screenshots/manual.png)

## Limitations

- Data is simulated, and the AI cause is a likely guess, not a diagnosis.
- Runs locally; it is not deployed.
- The maintenance guide was written for this demo and is not a manufacturer manual.
