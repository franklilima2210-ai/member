create table if not exists entitlements(
 email text not null, item text not null, created_at timestamptz default now(),
 primary key(email,item));
create table if not exists processed_orders(
 id text primary key, created_at timestamptz default now());
create table if not exists events(
 id bigserial primary key, type text not null, email text not null,
 item text, detail text, created_at timestamptz default now());
create index if not exists events_email_idx on events(email);
create index if not exists events_created_idx on events(created_at desc);
