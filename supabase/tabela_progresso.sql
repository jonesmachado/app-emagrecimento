create table progresso (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  data date not null,
  exercicio_id int not null,
  feito boolean default false,
  updated_at timestamp with time zone default now(),
  unique(user_id, data, exercicio_id)
);

-- Apenas o próprio usuário acessa seus dados
alter table progresso enable row level security;

create policy "usuario ve proprio progresso"
  on progresso for select
  using (auth.uid() = user_id);

create policy "usuario insere proprio progresso"
  on progresso for insert
  with check (auth.uid() = user_id);

create policy "usuario atualiza proprio progresso"
  on progresso for update
  using (auth.uid() = user_id);
