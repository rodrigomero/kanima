-- Etapa 2: view de saldo (plano, seção 4.4). security_invoker respeita o RLS de quem consulta.
create view public.saldo_aluno with (security_invoker = true) as
select a.id as aluno_id,
       a.professor_id,
       coalesce(sum(l.creditos), 0)::numeric(10,2) as saldo
from public.aluno a
left join public.lancamento l on l.aluno_id = a.id
group by a.id, a.professor_id;

revoke all on public.saldo_aluno from anon, authenticated;
grant select on public.saldo_aluno to authenticated;
