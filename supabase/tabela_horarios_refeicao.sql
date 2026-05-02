create table horarios_refeicao (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references auth.users(id) on delete cascade not null,
  tipo_refeicao text not null check (tipo_refeicao in ('cafe', 'almoco', 'lanche', 'jantar')),
  horario    time not null,
  unique(user_id, tipo_refeicao)
);

-- Apenas o próprio usuário acessa seus horários
alter table horarios_refeicao enable row level security;

create policy "usuario ve proprios horarios"
  on horarios_refeicao for select
  using (auth.uid() = user_id);

create policy "usuario insere proprios horarios"
  on horarios_refeicao for insert
  with check (auth.uid() = user_id);

create policy "usuario atualiza proprios horarios"
  on horarios_refeicao for update
  using (auth.uid() = user_id);

create policy "usuario deleta proprios horarios"
  on horarios_refeicao for delete
  using (auth.uid() = user_id);
