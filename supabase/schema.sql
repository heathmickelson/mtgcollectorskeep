-- Collectors Keep database schema.
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
--
-- Every table has a user_id column, and Row Level Security (RLS) policies make
-- Postgres itself reject any read/write where user_id isn't the logged-in user.
-- That's what makes the public "anon" key safe to ship in the browser.

-- Folders the user creates to organize their collection.
create table public.folders (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);

-- One row per printing + foil the user owns.
create table public.collection_entries (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users on delete cascade,
  scryfall_id      text not null,
  foil             boolean not null default false,
  quantity         integer not null default 1 check (quantity > 0),
  name             text not null,
  set_code         text,
  set_name         text,
  collector_number text,
  rarity           text,
  condition        text,
  language         text,
  purchase_price   numeric not null default 0,
  -- Deleting a folder keeps the cards; they just become unfiled.
  folder_id        uuid references public.folders on delete set null,
  card             jsonb,  -- cached Scryfall data (image, prices, legalities...)
  date_added       timestamptz not null default now(),
  -- Lets an import "upsert": re-importing a card adds to the same row.
  unique (user_id, scryfall_id, foil)
);

create table public.decks (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users on delete cascade,
  name         text not null,
  format       text not null,
  commander_id text,     -- scryfall id of the commander card (in deck_cards)
  bracket      smallint check (bracket between 1 and 5),
  created_at   timestamptz not null default now()
);

create table public.deck_cards (
  deck_id     uuid not null references public.decks on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  scryfall_id text not null,
  quantity    integer not null check (quantity > 0),
  card        jsonb not null,
  primary key (deck_id, scryfall_id)
);

-- Indexes so "load everything for this user" stays fast.
create index on public.folders (user_id);
create index on public.collection_entries (user_id);
create index on public.decks (user_id);
create index on public.deck_cards (user_id);

-- Row Level Security: each user can only see and change their own rows.
alter table public.folders            enable row level security;
alter table public.collection_entries enable row level security;
alter table public.decks              enable row level security;
alter table public.deck_cards         enable row level security;

-- (select auth.uid()) in parentheses is a Supabase-recommended speedup:
-- it's evaluated once per query instead of once per row.
create policy "own folders" on public.folders for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own entries" on public.collection_entries for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own decks" on public.decks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own deck cards" on public.deck_cards for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
