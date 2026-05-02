create table plano_alimentar (
  id uuid default gen_random_uuid() primary key,
  dia int not null,
  tipo_refeicao text not null,
  descricao text not null
);

alter table plano_alimentar enable row level security;

create policy "leitura para autenticados"
  on plano_alimentar for select
  to authenticated
  using (true);
