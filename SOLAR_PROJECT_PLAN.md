# AI Solar Fault Response System — Project Plan

## 0. මේ file එක පාවිච්චි කරන්නේ කොහොමද

අලුත් chat එකකට (හෝ වෙන account එකකට) මේ file එක upload කරලා මේක paste කරන්න:

> Read SOLAR_PROJECT_PLAN.md. I am at Phase __. Reply in Sinhala (technical words in English). Follow the Gate rule in Section 7 and the UI standard. Do not change the stack or schema without telling me why.

හැම වැඩ වාරයක් අන්තිමට **Section 10 (Progress log)** එක update කරන්න. Code එක GitHub එකට push කරන්න, මේ file එකත් repo එකේ තියන්න. අලුත් chat එකට error එකක් තියෙනවා නම් error text එකයි අදාළ code file එකයි දෙන්න. Keys, passwords කවදාවත් paste කරන්න එපා.

## 1. Project එක මොකක්ද

Solar panels 24ක simulated data එනවා. Panel එකක output එක අඩු වුණාම system එක අල්ලගෙන, 3D dashboard එකේ රතු කරලා, AI එකෙන් හේතුව අනුමාන කරලා, මිනිහෙක් approve කළාම technician ට job එක යවනවා.

**කාටද:** solar installation/maintenance companies. **වටිනාකම:** දෝෂයක් නොදැක තියෙන කාලය අඩු වෙනවා.

**පෙන්නන skills:** RAG, n8n, AI/LLM integration, webhooks/API, database, human approval, error handling, React, 3D web.

එක project එකකින් හැම job එකක්ම cover වෙන්නේ නෑ (lead generation, CRM, document processing මේකේ නෑ). RAG, n8n, automation, dashboard, AI integration, 3D jobs වලට මේක ගැළපෙනවා.

## 2. Stack (free)

| කොටස | Tool |
|---|---|
| Dashboard | Next.js + TypeScript + Tailwind |
| 3D | React Three Fiber (three.js) + drei |
| Automation | n8n (Docker, local) |
| Database | Supabase free tier |
| AI | Gemini API free tier |
| Notification | Telegram bot |

හැමදේම PC එකේ local run වෙනවා. Deploy කිරීම අවශ්‍ය නෑ, demo එක video එකක් විදිහට දෙනවා. හැමදේම (UI, 3D, workflows, database) අලුත් repo එකක මුල ඉඳන් හදනවා. පරණ projects වල code පාවිච්චි කරන්නේ නෑ.

## 3. Data flow

```
Simulator (browser) -> /api/readings -> n8n WF1 -> Supabase
                                          |-> fault? -> Gemini -> incident -> Telegram notify
Dashboard <- /api/state (every 3s) <- Supabase
Approve button -> /api/approve -> n8n WF2 -> Telegram technician message
```

Approve button එක dashboard එකේ තියෙන්නේ localhost එකේ tunnel නැතුව වැඩ කරන්න ඕන නිසා. Telegram එකෙන් යන්නේ messages විතරයි.

## 4. Database (Supabase SQL editor)

```sql
create table panels (
  id int primary key,
  row_no int not null,
  col_no int not null,
  watts numeric default 0,
  low_count int default 0,
  status text default 'ok'  -- ok | fault
);

insert into panels (id, row_no, col_no)
select g, (g-1)/6, (g-1)%6 from generate_series(1,24) g;

create table incidents (
  id bigint generated always as identity primary key,
  panel_id int references panels(id),
  ratio numeric,
  cause text,
  action text,
  severity text,          -- low | medium | high
  status text default 'pending', -- pending | approved | rejected | resolved
  created_at timestamptz default now(),
  decided_at timestamptz
);

create unique index one_open_incident on incidents(panel_id)
  where status in ('pending','approved');

create table events (
  id bigint generated always as identity primary key,
  incident_id bigint,
  message text not null,
  created_at timestamptz default now()
);

alter table panels enable row level security;
alter table incidents enable row level security;
alter table events enable row level security;
```

Supabase secret (service role) key එක පාවිච්චි කරන්නේ n8n සහ Next.js server routes වල විතරයි.

## 5. API contract

`.env.local`: `N8N_READINGS_URL`, `N8N_APPROVE_URL`, `N8N_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`

- `POST /api/readings` body: `{ "readings": [ { "panel_id": 1, "watts": 302.5 } ] }` (24ම)
- `GET /api/state` returns `{ panels, incidents, events }`
- `POST /api/approve` body: `{ "incident_id": 5, "decision": "approved" | "rejected" }`
- n8n වලට යන requests වල `x-api-key` header එක (Webhook node: Header Auth)

## 6. n8n workflows

**WF1: Readings**
1. Webhook (POST `readings`, Header Auth)
2. Supabase/HTTP: panels ටික ගන්න
3. Code: detection (පහළ)
4. Supabase: panels update (watts, low_count, status)
5. IF: අලුත් fault තියෙනවද (open incident නැති panel)
6. Gemini: cause, action, severity JSON විදිහට
7. Code: JSON parse. fail වුණොත් cause = "Needs manual inspection", severity = "medium"
8. Supabase: incident + event insert
9. Telegram: manager ට "Panel X fault, dashboard එකෙන් approve කරන්න"
10. Respond to Webhook

Detection logic:
```
median = median(all watts)
if median < 80: cloud/night -> fault check කරන්න එපා
ratio = watts / median
if ratio < 0.7: low_count += 1  else low_count = 0
if low_count >= 3: fault
```

AI prompt:
```
You assist a solar maintenance team. Data is simulated.
Panel {{id}}, ratio to array median: {{ratio}}, neighbours' ratios: {{list}}.
Return only JSON: {"cause": "...", "action": "...", "severity": "low|medium|high"}
The cause is a likely guess, not a diagnosis. Keep each field under 25 words.
```
AI call එක වෙන්නේ අලුත් incident එකකට විතරයි (free limit ඉතුරු වෙන්න).

**WF2: Approval**
Webhook -> incident එක තවම `pending` ද කියලා check -> update -> event insert -> approved නම් Telegram technician message -> Respond

**WF3: Error alert**
Error Trigger -> Telegram message. WF1, WF2 settings වල "Error workflow" විදිහට මේක තෝරන්න.

## 6b. RAG: Maintenance manual assistant

ඔයාම ලියන, හිතලා හදපු maintenance guide එකක් (පිටු 3-5: shade, dust, dead panel, safety). ඇත්ත manufacturer manuals copy කරන්න එපා.

```sql
create extension if not exists vector;

create table documents (
  id bigserial primary key,
  content text,
  metadata jsonb,
  embedding vector   -- dimension fix කරලා නෑ; demo size එකට index ඕන නෑ
);
alter table documents enable row level security;

create function match_documents (
  query_embedding vector,
  match_count int default null,
  filter jsonb default '{}'
) returns table (id bigint, content text, metadata jsonb, similarity float)
language sql stable as $$
  select id, content, metadata, 1 - (embedding <=> query_embedding)
  from documents
  where metadata @> filter
  order by embedding <=> query_embedding
  limit match_count;
$$;

alter table incidents add column steps text, add column source text;
```

- **WF4 Ingest:** file upload -> text splitter -> Gemini Embeddings -> Supabase Vector Store (insert). Metadata: section නම
- **WF1 වෙනස:** අලුත් incident එකකට manual එකෙන් අදාළ කොටස් 3ක් search -> prompt එකට දාන්න -> `steps`, `source` save කරන්න
- **WF5 Ask:** `POST /api/ask` -> search -> Gemini. Prompt: "Answer only from the context. If it is not there, say you don't know." Source section නම පෙන්නන්න
- ingest සහ search දෙකටම එකම embedding model එක

## 7. Build rules, UI standard, phases

### Gate rule (AI assistant එකත් මේක අනුගමනය කරන්න)
1. එක වරකට එක step එකයි. Step එකකට: මොකක්ද කරන්නේ, code/clicks, test කරන විදිහ, බලාපොරොත්තු වෙන result
2. Samith result එක (screenshot / output) පෙන්නනකම් ඊළඟ step එකට යන්න එපා
3. Phase එකේ tests **ඔක්කොම pass** නම් විතරක් ඊළඟ phase. Fail එකක් තියෙනවා නම් මුලින් ඒක හදන්න
4. කලින් phase වල වැඩ කරපු දේ කැඩිලා නැද්ද බලන්න (කලින් ප්‍රධාන test එක ආයේ run කරන්න)
5. Pass වුණාම `git commit`, `git tag p<number>`, Progress log update
6. Target (Section 1 + RAG) අඩු කරන්නේ නෑ. හිරවුණොත් වෙන විසඳුමක් හොයන්න, කරන වෙනසක් log එකේ ලියන්න

### UI standard (හැම page එකකටම)
- Dark theme: background slate-950, cards slate-900, border slate-800
- Accent amber-400. Status colours: ok emerald, pending amber, fault rose. Colour එකට අමතරව text label එකකුත්
- Font එකයි spacing scale එකයි හැමතැනම එකමයි; icons lucide-react
- Layout: sidebar (Overview, Incidents, Manual Assistant) + header (live status, "Simulated data" badge)
- Overview: stat cards (total output, healthy, faults, pending), panel array, incident list
- හැම data view එකකටම loading, empty, error states
- 1440px සහ 390px දෙකේම බිඳෙන්නේ නෑ
- Components: `StatCard`, `StatusBadge`, `PanelGrid`, `PanelDrawer`, `IncidentCard`, `Timeline`, `SimulatorControls`

### Phases

**P1 Setup**
Steps: Node, Git, Docker check -> Next.js project -> Supabase tables (Section 4) -> n8n container (data volume එකක් එක්ක) -> Telegram bot -> `.env.local` -> GitHub push
Tests: [ ] app එක localhost එකේ open වෙනවා [ ] panels rows 24 [ ] n8n restart කළාමත් workflow තියෙනවා [ ] bot එකෙන් test message [ ] `.env.local` GitHub එකේ නෑ

**P2 UI (mock data)**
Steps: theme -> layout -> stat cards -> panel grid -> drawer -> incident list
Tests: [ ] UI standard එකේ හැම item එකක්ම [ ] mock fault panel එක පේනවා [ ] console errors නෑ [ ] `npm run build` pass

**P3 Simulator**
Steps: Normal / Shade / Dust / Dead panel / Cloud buttons, තත්පර 3කට readings 24
Tests: [ ] mode 5ම වෙනස් data දෙනවා [ ] Stop button එකෙන් නවතිනවා

**P4 Detection (WF1, AI නැතුව)**
Steps: webhook + header auth -> detection code -> DB updates -> incident insert -> `/api/readings`
Tests: [ ] Dead panel: readings 3කින් incident එකක් [ ] තව readings ආවත් duplicate නෑ [ ] Cloud: incident නෑ [ ] වැරදි key එකකින් request reject

**P5 Live dashboard + Approval (WF2)**
Steps: `/api/state` polling -> mock data අයින් කිරීම -> Approve/Reject -> timeline
Tests: [ ] fault එක තත්පර 10ක් ඇතුළත පේනවා [ ] approve/reject DB එකේ save [ ] දෙපාර click කළාම එක decision එකයි [ ] n8n off කළාම UI එකේ error message

**P6 AI + Telegram**
Steps: Gemini node -> JSON parse + fallback -> manager message -> technician message
Tests: [ ] අලුත් incident එකකට AI call එකයි [ ] වැරදි API key එකකින් fallback text, system එක නවතින්නේ නෑ [ ] approve කළාම විතරක් technician message

**P7 3D view**
Steps: R3F scene -> panels 24 -> status colours/glow -> click -> drawer -> 2D/3D toggle
Tests: [ ] 2D, 3D එකම data [ ] click කළ panel එකම open වෙනවා [ ] ඔයාගේ laptop එකේ smooth

**P8 Errors + Repair**
Steps: WF3 error workflow -> "Mark repaired" (decision `resolved`, approved incident වලට විතරයි; incident resolved, panel status ok, low_count 0, simulator fault off)
Tests: [ ] හිතාමතා node එකක් කඩලා alert එනවා (production webhook එකෙන්) [ ] repair පස්සේ panel එක කොළ, අලුත් fault එකක් ආයේ අල්ලනවා

**P9 RAG** (Section 6b)
Tests: [ ] manual එකේ ප්‍රශ්න 5කට හරි උත්තර + source [ ] නැති ප්‍රශ්න 3කට "I don't know" [ ] incident එකේ steps + source

**P10 Final**
Steps: README, architecture diagram, screenshots, video
Tests: [ ] DB reset කරලා මුල සිට සම්පූර්ණ flow එක දිගටම 3 පාරක් error නැතුව [ ] README එකෙන් clean clone එකක් run වෙනවා [ ] repo එකේ keys නෑ [ ] "Simulated data" පේනවා

## 8. Demo video (විනාඩි 2ට අඩු)

1. ගැටලුව එක වාක්‍යයකින්
2. සාමාන්‍ය 3D array
3. Dead panel click -> රතු වෙනවා
4. AI අනුමානය + Telegram message (phone එක පෙන්නන්න)
5. Approve -> technician message
6. Manual එකෙන් steps + source; නැති ප්‍රශ්නෙකට "I don't know"
7. Cloud click -> false alarm නෑ
8. n8n workflow එක + error alert
9. "Simulated data. The same pattern works for other monitoring and approval workflows."

## 9. Upwork එකේ ලියද්දී

- "Demo project with simulated sensor data" කියලා පැහැදිලිව දාන්න
- Client deployment එකක් හෝ ඇත්ත hardware integration එකක් කියලා කියන්න එපා
- Portfolio title: *Solar Fault Detection and Response: n8n, RAG, 3D Dashboard*

## 10. Progress log

| Date | Phase | කළ දේ | ඊළඟට / errors |
|---|---|---|---|
| 2026-12-23 | Plan | Plan හැදුවා | P1 |
