-- Organizations (each LeadForge customer)
create table organizations (
  id uuid primary key default gen_random_uuid(),
  clerk_org_id text unique not null,
  name text not null,
  notification_email text,
  tracking_domain text,
  min_score_threshold integer default 40,
  notifications_paused boolean default false,
  created_at timestamptz default now()
);

-- Tracking snippets (one per org)
create table tracking_snippets (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade not null,
  snippet_key text unique not null,
  created_at timestamptz default now()
);

create index idx_snippets_key on tracking_snippets(snippet_key);

-- Visitors (anonymous until form submission)
create table visitors (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade not null,
  fingerprint text not null,
  first_seen timestamptz default now(),
  last_seen timestamptz default now(),
  geo_location jsonb,
  device text,
  browser text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  unique(org_id, fingerprint)
);

create index idx_visitors_org_fp on visitors(org_id, fingerprint);

-- Visitor events (behavioral tracking)
create table visitor_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid references visitors(id) on delete cascade not null,
  event_type text not null,
  page_url text,
  metadata jsonb,
  timestamp timestamptz default now()
);

create index idx_events_visitor_time on visitor_events(visitor_id, timestamp);

-- Leads (created on form submission)
create table leads (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade not null,
  visitor_id uuid references visitors(id) on delete set null,
  email text not null,
  name text,
  form_data jsonb,
  email_valid boolean,
  is_personal_email boolean,
  is_disposable_email boolean,
  company_name text,
  company_domain text,
  company_size text,
  company_industry text,
  company_summary text,
  behavior_score integer,
  firmographic_score integer,
  email_quality_score integer,
  final_score integer,
  intent_tier text,
  ai_pitch text,
  status text default 'new',
  notified_at timestamptz,
  created_at timestamptz default now()
);

create index idx_leads_org_created on leads(org_id, created_at desc);
create index idx_leads_org_tier on leads(org_id, intent_tier);
