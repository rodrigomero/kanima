-- Etapa 8: extrato do aluno (plano, Etapa 8, tarefa 4).
-- Todas as colunas de lancamento, mais o saldo após cada linha, se já foi
-- estornado e o valor esperado pelo nominal. A ordem é estável: data, criado_em, id.
-- security_invoker respeita o RLS de quem consulta.
create view public.extrato_aluno with (security_invoker = true) as
select l.*,
       (sum(l.creditos) over (
          partition by l.aluno_id
          order by l.data, l.criado_em, l.id
        ))::numeric(10,2) as saldo_apos,
       exists (
         select 1 from public.lancamento e where e.estorno_de_id = l.id
       ) as estornado,
       case when l.tipo = 'pagamento'
            then (l.creditos * l.valor_nominal)::numeric(10,2)
       end as valor_esperado
from public.lancamento l;

revoke all on public.extrato_aluno from anon, authenticated;
grant select on public.extrato_aluno to authenticated;
