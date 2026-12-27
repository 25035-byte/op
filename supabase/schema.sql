create extension if not exists pgcrypto;

do $$ begin
  create type user_role as enum ('administrateur', 'responsable_scolarite', 'enseignant');
exception when duplicate_object then null; end $$;

do $$ begin
  create type session_type as enum ('Cours', 'TD', 'TP');
exception when duplicate_object then null; end $$;

do $$ begin
  create type room_kind as enum ('Salle', 'Amphi', 'Laboratoire');
exception when duplicate_object then null; end $$;

create table if not exists academic_levels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  "order" int not null default 0
);

create table if not exists specialties (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null
);

create table if not exists periods (
  id int primary key,
  code text not null unique,
  label text not null,
  start text not null,
  "end" text not null,
  "order" int not null default 0
);

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role user_role not null default 'enseignant',
  teacher_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists teachers (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text unique,
  phone text,
  specialty_id uuid references specialties(id),
  max_hours int not null default 20,
  availability jsonb not null default '{}'::jsonb,
  active boolean not null default true
);

alter table profiles drop constraint if exists profiles_teacher_id_fkey;
alter table profiles add constraint profiles_teacher_id_fkey foreign key (teacher_id) references teachers(id) on delete set null;

create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  level_id uuid references academic_levels(id),
  specialty_id uuid references specialties(id),
  semester text,
  size int default 30
);

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  student_number text not null unique,
  first_name text not null,
  last_name text not null,
  email text,
  level_id uuid references academic_levels(id),
  specialty_id uuid references specialties(id),
  group_id uuid references groups(id),
  active boolean not null default true
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  credits int default 2,
  level_id uuid references academic_levels(id),
  specialty_id uuid references specialties(id),
  teacher_id uuid references teachers(id) on delete set null,
  session_type session_type default 'Cours'
);

create table if not exists classrooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  kind room_kind not null default 'Salle',
  capacity int not null default 30,
  building text,
  equipment jsonb not null default '[]'::jsonb,
  active boolean not null default true
);

create table if not exists laboratories (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null unique references classrooms(id) on delete cascade,
  responsible text,
  equipment jsonb not null default '[]'::jsonb
);

create table if not exists schedule_entries (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  course_id uuid references courses(id) on delete set null,
  group_id uuid not null references groups(id) on delete cascade,
  room_id uuid not null references classrooms(id) on delete cascade,
  day smallint not null check (day between 0 and 5),
  period smallint not null check (period between 0 and 4),
  session_type session_type not null default 'Cours',
  academic_year text not null default '2026–2027',
  notes text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists schedule_entries_slot on schedule_entries(day, period);
create index if not exists schedule_entries_teacher on schedule_entries(teacher_id, day, period);
create index if not exists schedule_entries_room on schedule_entries(room_id, day, period);

create table if not exists examinations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  course_id uuid references courses(id) on delete set null,
  level_id uuid references academic_levels(id),
  specialty_id uuid references specialties(id),
  group_id uuid references groups(id),
  teacher_id uuid references teachers(id) on delete set null,
  supervisor_id uuid references teachers(id) on delete set null,
  room_id uuid references classrooms(id) on delete set null,
  exam_date date not null,
  period smallint not null check (period between 0 and 4),
  duration int default 120,
  type text not null default 'Partiel',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null default 'Activité académique',
  event_date date not null,
  start_time time not null,
  end_time time not null,
  location text,
  room_id uuid references classrooms(id) on delete set null,
  organizer_id uuid references teachers(id) on delete set null,
  participants jsonb not null default '[]'::jsonb,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists defenses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  student_id uuid references students(id) on delete set null,
  level_id uuid references academic_levels(id),
  specialty_id uuid references specialties(id),
  defense_date date not null,
  start_time time not null,
  end_time time not null,
  room_id uuid references classrooms(id) on delete set null,
  supervisor_id uuid references teachers(id) on delete set null,
  jury jsonb not null default '[]'::jsonb,
  grade numeric(5,2),
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_label text not null,
  actor text not null,
  created_at timestamptz not null default now()
);

create or replace function public.current_role() returns text
language sql stable security definer set search_path = public as $$
  select role::text from public.profiles where id = auth.uid();
$$;

create or replace function public.can_manage() returns boolean
language sql stable security definer set search_path = public as $$
  select public.current_role() in ('administrateur', 'responsable_scolarite');
$$;

create or replace function public.enforce_schedule_conflicts() returns trigger
language plpgsql as $$
declare
  conflict text;
begin
  select 'Enseignant déjà occupé sur ce créneau' into conflict
  from schedule_entries
  where day = new.day and period = new.period and teacher_id = new.teacher_id and id <> new.id
  limit 1;
  if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;

  select 'Salle déjà occupée sur ce créneau' into conflict
  from schedule_entries
  where day = new.day and period = new.period and room_id = new.room_id and id <> new.id
  limit 1;
  if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;

  select 'Groupe déjà en cours sur ce créneau' into conflict
  from schedule_entries
  where day = new.day and period = new.period and group_id = new.group_id and id <> new.id
  limit 1;
  if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;

  return new;
end;
$$;

drop trigger if exists trg_schedule_conflicts on schedule_entries;
create trigger trg_schedule_conflicts before insert or update on schedule_entries
for each row execute function public.enforce_schedule_conflicts();

create or replace function public.enforce_exam_conflicts() returns trigger
language plpgsql as $$
declare
  conflict text;
begin
  if new.room_id is not null then
    select 'Salle d’examen déjà réservée' into conflict
    from examinations
    where exam_date = new.exam_date and period = new.period and room_id = new.room_id and id <> new.id
    limit 1;
    if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;
  end if;
  if new.group_id is not null then
    select 'Groupe déjà convoqué à un examen' into conflict
    from examinations
    where exam_date = new.exam_date and period = new.period and group_id = new.group_id and id <> new.id
    limit 1;
    if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;
  end if;
  if new.supervisor_id is not null then
    select 'Surveillant déjà affecté' into conflict
    from examinations
    where exam_date = new.exam_date and period = new.period
      and (supervisor_id = new.supervisor_id or teacher_id = new.supervisor_id)
      and id <> new.id
    limit 1;
    if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_exam_conflicts on examinations;
create trigger trg_exam_conflicts before insert or update on examinations
for each row execute function public.enforce_exam_conflicts();

create or replace function public.enforce_event_conflicts() returns trigger
language plpgsql as $$
declare
  conflict text;
begin
  if new.room_id is not null then
    select 'Lieu déjà réservé sur cette plage horaire' into conflict
    from events
    where event_date = new.event_date and room_id = new.room_id
      and new.start_time < end_time and start_time < new.end_time
      and id <> new.id
    limit 1;
    if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;

    select 'Salle déjà réservée pour une soutenance' into conflict
    from defenses
    where defense_date = new.event_date and room_id = new.room_id
      and new.start_time < end_time and start_time < new.end_time
    limit 1;
    if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_event_conflicts on events;
create trigger trg_event_conflicts before insert or update on events
for each row execute function public.enforce_event_conflicts();

create or replace function public.enforce_defense_conflicts() returns trigger
language plpgsql as $$
declare
  conflict text;
begin
  if new.room_id is not null then
    select 'Salle déjà réservée pour une soutenance' into conflict
    from defenses
    where defense_date = new.defense_date and room_id = new.room_id
      and new.start_time < end_time and start_time < new.end_time
      and id <> new.id
    limit 1;
    if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;

    select 'Salle déjà réservée par un événement' into conflict
    from events
    where event_date = new.defense_date and room_id = new.room_id
      and new.start_time < end_time and start_time < new.end_time
    limit 1;
    if conflict is not null then raise exception '%', conflict using errcode = '23505'; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_defense_conflicts on defenses;
create trigger trg_defense_conflicts before insert or update on defenses
for each row execute function public.enforce_defense_conflicts();

alter table academic_levels enable row level security;
alter table periods enable row level security;
alter table specialties enable row level security;
alter table profiles enable row level security;
alter table teachers enable row level security;
alter table groups enable row level security;
alter table students enable row level security;
alter table courses enable row level security;
alter table classrooms enable row level security;
alter table laboratories enable row level security;
alter table schedule_entries enable row level security;
alter table examinations enable row level security;
alter table events enable row level security;
alter table defenses enable row level security;
alter table activity_logs enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'academic_levels','periods','specialties','profiles','teachers','groups','students',
    'courses','classrooms','laboratories','schedule_entries','examinations',
    'events','defenses','activity_logs'
  ] loop
    execute format('drop policy if exists read_all on %I', t);
    execute format('create policy read_all on %I for select to authenticated using (true)', t);
  end loop;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'academic_levels','periods','specialties','profiles','teachers','groups','students',
    'courses','classrooms','laboratories','schedule_entries','examinations',
    'events','defenses','activity_logs'
  ] loop
    execute format('drop policy if exists manage_all on %I', t);
    execute format('create policy manage_all on %I for all to authenticated using (public.can_manage()) with check (public.can_manage())', t);
  end loop;
end $$;

create policy teacher_own_profile on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy teacher_own_schedule on schedule_entries for insert to authenticated
  with check (public.current_role() = 'enseignant' and teacher_id in (
    select teacher_id from profiles where id = auth.uid()
  ));

create policy teacher_update_schedule on schedule_entries for update to authenticated
  using (public.current_role() = 'enseignant' and teacher_id in (
    select teacher_id from profiles where id = auth.uid()
  )) with check (public.current_role() = 'enseignant' and teacher_id in (
    select teacher_id from profiles where id = auth.uid()
  ));

create policy teacher_delete_schedule on schedule_entries for delete to authenticated
  using (public.current_role() = 'enseignant' and teacher_id in (
    select teacher_id from profiles where id = auth.uid()
  ));
