create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text,
 role text not null default 'user' check (role in ('user','founder')),
 plan text not null default 'free' check (plan in ('free','luminar_10k','pentagon_30k')),
 plan_expires_at timestamptz,
 created_at timestamptz not null default now()
);

create table if not exists public.chats (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null default 'New chat',
 archived_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.messages (
 id uuid primary key default gen_random_uuid(),
 chat_id uuid not null references public.chats(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check (role in ('system','user','assistant')),
 content text not null,
 model_alias text,
 created_at timestamptz not null default now()
);

create table if not exists public.preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 custom_instructions text default '',
 personality text default 'balanced',
 memory_enabled boolean not null default true,
 updated_at timestamptz not null default now()
);

create table if not exists public.model_aliases (
 alias text primary key,
 display_name text not null,
 upstream_model text,
 enabled boolean not null default false,
 updated_at timestamptz not null default now()
);

insert into public.model_aliases(alias,display_name,upstream_model,enabled) values
 ('zahr-mini','Zahr Mini',null,false),('zahr-extra','Zahr Extra',null,false),
 ('zahr-pro','Zahr Pro',null,false),('zahr-water','Zahr Water',null,false),
 ('zahr-helium','Zahr Helium',null,false),('zahr-luminar','Zahr Luminar',null,false),
 ('zahr-pentagon','Zahr Pentagon',null,false)
on conflict(alias) do nothing;

create table if not exists public.api_keys (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null,
 prefix text not null,
 key_hash text not null unique,
 created_at timestamptz not null default now(),
 revoked_at timestamptz,
 expires_at timestamptz
);

create table if not exists public.api_requests (
 id bigint generated always as identity primary key,
 api_key_id uuid not null references public.api_keys(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 model_alias text,
 status_code integer,
 created_at timestamptz not null default now()
);

create table if not exists public.subscription_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 plan text not null check (plan in ('luminar_10k','pentagon_30k')),
 note text default '',
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 reviewed_by uuid references auth.users(id),
 reviewed_at timestamptz,
 created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
 id bigint generated always as identity primary key,
 actor_id uuid references auth.users(id),
 action text not null,
 target_user_id uuid references auth.users(id),
 details jsonb not null default '{}',
 created_at timestamptz not null default now()
);

create table if not exists public.library_files (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 bucket text not null default 'user-library',
 object_path text not null,
 file_name text not null,
 mime_type text,
 size_bytes bigint,
 created_at timestamptz not null default now()
);

create table if not exists public.image_usage (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);

create table if not exists public.memories (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 content text not null,
 source_chat_id uuid references public.chats(id) on delete set null,
 created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,email) values(new.id,new.email) on conflict(id) do nothing;
 insert into public.preferences(user_id) values(new.id) on conflict(user_id) do nothing;
 return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.preferences enable row level security;
alter table public.api_keys enable row level security;
alter table public.subscription_requests enable row level security;
alter table public.library_files enable row level security;
alter table public.memories enable row level security;
alter table public.image_usage enable row level security;

-- Profiles are read-only to ordinary clients: role and plan cannot be self-assigned.
create policy "read own profile" on public.profiles for select using (auth.uid()=id);
create policy "read own chats" on public.chats for select using(auth.uid()=user_id);
create policy "insert own chats" on public.chats for insert with check(auth.uid()=user_id);
create policy "update own chats" on public.chats for update using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "delete own chats" on public.chats for delete using(auth.uid()=user_id);
create policy "read own messages" on public.messages for select using(auth.uid()=user_id);
create policy "insert own messages" on public.messages for insert with check(auth.uid()=user_id and exists(select 1 from public.chats c where c.id=chat_id and c.user_id=auth.uid()));
create policy "read own preferences" on public.preferences for select using(auth.uid()=user_id);
create policy "insert own preferences" on public.preferences for insert with check(auth.uid()=user_id);
create policy "update own preferences" on public.preferences for update using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "read own api keys" on public.api_keys for select using(auth.uid()=user_id);
create policy "read own subscription requests" on public.subscription_requests for select using(auth.uid()=user_id);
create policy "create own subscription requests" on public.subscription_requests for insert with check(auth.uid()=user_id);
create policy "read own library files" on public.library_files for select using(auth.uid()=user_id);
create policy "read own memories" on public.memories for select using(auth.uid()=user_id);
create policy "read own image usage" on public.image_usage for select using(auth.uid()=user_id);

-- No client policies for model_aliases, api_requests, audit_logs, or writes to profiles.
-- Server-side service role is required for privileged operations.
