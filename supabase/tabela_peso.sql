create table peso (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  data date not null,
  valor numeric(5,2) not null,
  created_at timestamp with time zone default now(),
  unique(user_id, data)
);

alter table peso enable row level security;

create policy "usuario ve proprio peso"
  on peso for select
  using (auth.uid() = user_id);

create policy "usuario insere proprio peso"
  on peso for insert
  with check (auth.uid() = user_id);

create policy "usuario atualiza proprio peso"
  on peso for update
  using (auth.uid() = user_id);
