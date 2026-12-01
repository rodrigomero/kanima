-- Etapa 2: RLS e permissões (plano, seção 4.2)

alter table public.professor   enable row level security;
alter table public.responsavel enable row level security;
alter table public.aluno       enable row level security;
alter table public.horario     enable row level security;
alter table public.aula        enable row level security;
alter table public.lancamento  enable row level security;

-- anônimo não lê nem grava nada
revoke all on public.professor, public.responsavel, public.aluno,
              public.horario, public.aula, public.lancamento from anon;

-- authenticated: só o necessário (sem truncate, references, trigger).
-- O que cada professor pode de fato fazer é decidido pelas políticas abaixo:
-- sem política de insert/update/delete, a operação não passa pelo RLS.
revoke all on public.professor, public.responsavel, public.aluno,
              public.horario, public.aula, public.lancamento from authenticated;
grant select, insert, update, delete on public.responsavel, public.aluno,
  public.horario, public.aula, public.lancamento to authenticated;
grant select on public.professor to authenticated;
grant update (nome, usuario, celular, endereco) on public.professor to authenticated;

-- professor: lê e atualiza só a própria linha (a linha nasce pelo gatilho de cadastro)
create policy professor_select on public.professor
  for select to authenticated using (id = (select auth.uid()));
create policy professor_update on public.professor
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- responsável e aluno: leitura, insert e update do próprio professor (sem delete)
create policy responsavel_select on public.responsavel
  for select to authenticated using (professor_id = (select auth.uid()));
create policy responsavel_insert on public.responsavel
  for insert to authenticated with check (professor_id = (select auth.uid()));
create policy responsavel_update on public.responsavel
  for update to authenticated
  using (professor_id = (select auth.uid())) with check (professor_id = (select auth.uid()));

create policy aluno_select on public.aluno
  for select to authenticated using (professor_id = (select auth.uid()));
create policy aluno_insert on public.aluno
  for insert to authenticated with check (professor_id = (select auth.uid()));
create policy aluno_update on public.aluno
  for update to authenticated
  using (professor_id = (select auth.uid())) with check (professor_id = (select auth.uid()));

-- horário, aula e lançamento: só leitura; a escrita é feita pelas funções (Etapa 3)
create policy horario_select on public.horario
  for select to authenticated using (professor_id = (select auth.uid()));
create policy aula_select on public.aula
  for select to authenticated using (professor_id = (select auth.uid()));
create policy lancamento_select on public.lancamento
  for select to authenticated using (professor_id = (select auth.uid()));
