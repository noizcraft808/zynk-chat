-- Zynk Chat Veritabanı Şeması (Supabase / PostgreSQL)

create table profiles (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  age int,
  gender text,
  bio text,
  vibe_note text,
  interests text[],
  active_hours_in_app numeric(10,2) default 0,
  is_online boolean default true,
  created_at timestamptz default now()
);

create table voice_rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid references profiles(id) on delete cascade,
  title text not null,
  topic_tag text not null,
  max_seats int default 20,
  is_locked boolean default false,
  passcode text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table swipes (
  id uuid primary key default gen_random_uuid(),
  swiper_id uuid references profiles(id) on delete cascade,
  target_id uuid references profiles(id) on delete cascade,
  direction text check (direction in ('like', 'pass')),
  created_at timestamptz default now(),
  unique(swiper_id, target_id)
);

create table private_calls (
  id uuid primary key default gen_random_uuid(),
  caller_id uuid references profiles(id) on delete cascade,
  callee_id uuid references profiles(id) on delete cascade,
  agora_channel_name text not null,
  status text check (status in ('ringing', 'active', 'ended')) default 'ringing',
  started_at timestamptz default now(),
  ended_at timestamptz
);
