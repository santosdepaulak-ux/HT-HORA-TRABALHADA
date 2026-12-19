create table if not exists app_store (
  owner_key text primary key,
  version integer not null default 1,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
