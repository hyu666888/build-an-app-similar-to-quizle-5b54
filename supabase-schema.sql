-- Run this in your Supabase SQL Editor

-- Profiles (auto-created when a user signs up)
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  avatar_url text,
  created_at timestamptz default now()
);
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Auto-create profile on sign up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Friend requests
create table if not exists friend_requests (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references auth.users on delete cascade,
  to_id uuid not null references auth.users on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz default now(),
  unique (from_id, to_id)
);
alter table friend_requests enable row level security;

create policy "Users can view their own friend requests"
  on friend_requests for select
  using (auth.uid() = from_id or auth.uid() = to_id);

create policy "Users can send friend requests"
  on friend_requests for insert
  with check (auth.uid() = from_id);

create policy "Recipients can update (accept) requests"
  on friend_requests for update
  using (auth.uid() = to_id);

create policy "Parties can delete requests"
  on friend_requests for delete
  using (auth.uid() = from_id or auth.uid() = to_id);


-- Study rooms
create table if not exists study_rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  host_id uuid not null references auth.users on delete cascade,
  deck_id text not null,
  state text not null default 'waiting' check (state in ('waiting', 'studying', 'finished')),
  current_card_index integer not null default 0,
  created_at timestamptz default now()
);
alter table study_rooms enable row level security;

create policy "Anyone authenticated can view rooms"
  on study_rooms for select
  using (auth.uid() is not null);

create policy "Authenticated users can create rooms"
  on study_rooms for insert
  with check (auth.uid() = host_id);

create policy "Host can update room"
  on study_rooms for update
  using (auth.uid() = host_id);

create policy "Host can delete room"
  on study_rooms for delete
  using (auth.uid() = host_id);


-- Enable Realtime for study_rooms (run in SQL editor)
-- alter publication supabase_realtime add table study_rooms;
