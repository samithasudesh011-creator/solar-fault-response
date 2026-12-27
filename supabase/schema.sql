-- Solar Fault Response: run once in the Supabase SQL editor of a new project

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

create extension if not exists vector;

create table documents (
  id bigserial primary key,
  content text,
  metadata jsonb,
  embedding vector   -- no fixed dimension; no index needed at demo size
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
