-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'other',
  date date not null,
  time text not null default '19:00',
  place text not null,
  note text default '',
  by_name text default '',
  sample boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists rsvps (
  plan_id uuid not null references plans(id) on delete cascade,
  device_id text not null,
  name text not null,
  status text not null check (status in ('in','maybe','out','')),
  updated_at timestamptz not null default now(),
  primary key (plan_id, device_id)
);

alter table plans enable row level security;
alter table rsvps enable row level security;

-- Anyone with the link can read, add and reply (no sign-in). Tighten later if needed.
create policy "plans read"   on plans for select using (true);
create policy "plans add"    on plans for insert with check (true);
create policy "plans delete" on plans for delete using (true);
create policy "rsvps read"   on rsvps for select using (true);
create policy "rsvps add"    on rsvps for insert with check (true);
create policy "rsvps edit"   on rsvps for update using (true) with check (true);

-- Live updates
alter publication supabase_realtime add table plans;
alter publication supabase_realtime add table rsvps;

-- Sample plans (delete these rows once you add real ones)
insert into plans (title, kind, date, time, place, note, by_name, sample) values
 ('First-day movie night','cinema', current_date + 4,'19:30','Prasads Multiplex, Hyderabad','Every new release deserves a full house.','Madhapur',true),
 ('Sunday cricket & chai','cricket', current_date + 8,'07:00','Gachibowli Ground','Bring your own bat. Chai after the last over.','Madhapur',true),
 ('Late show and biryani','cinema', current_date + 15,'22:00','Madhapur','Pick the film together in the group.','Madhapur',true);
