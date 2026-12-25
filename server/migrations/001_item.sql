create table item (
  id bigint generated always as identity primary key,
  text text not null check (length(text) between 1 and 200),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
