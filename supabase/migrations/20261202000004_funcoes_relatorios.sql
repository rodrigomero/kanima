-- Etapa 3: relatórios (plano, seção 5.3; regras 10 e 11). Rodam com o RLS de quem chama.

create function public.relatorio_diferenca(p_inicio date, p_fim date)
returns table (aluno_id uuid, aluno_nome text, pagamentos integer, creditos numeric,
               valor_recebido numeric, valor_esperado numeric, diferenca numeric)
language sql stable security invoker set search_path = '' as $$
  select a.id,
         a.nome,
         count(*)::integer,
         sum(l.creditos),
         sum(l.valor_pago),
         sum(l.creditos * coalesce(l.valor_nominal, 0)),
         sum(l.valor_pago) - sum(l.creditos * coalesce(l.valor_nominal, 0))
    from public.lancamento l
    join public.aluno a on a.id = l.aluno_id and a.professor_id = l.professor_id
   where l.tipo = 'pagamento'
     and l.data between p_inicio and p_fim
     and not exists (select 1 from public.lancamento e where e.estorno_de_id = l.id)
   group by a.id, a.nome
   order by a.nome, a.id
$$;

create function public.receita_mensal(p_inicio date, p_fim date)
returns table (mes date, valor_recebido numeric, valor_esperado numeric, diferenca numeric)
language sql stable security invoker set search_path = '' as $$
  select date_trunc('month', l.data)::date,
         sum(l.valor_pago),
         sum(l.creditos * coalesce(l.valor_nominal, 0)),
         sum(l.valor_pago) - sum(l.creditos * coalesce(l.valor_nominal, 0))
    from public.lancamento l
   where l.tipo = 'pagamento'
     and l.data between p_inicio and p_fim
     and not exists (select 1 from public.lancamento e where e.estorno_de_id = l.id)
   group by 1
   order by 1
$$;

revoke execute on function public.relatorio_diferenca(date, date) from public, anon;
revoke execute on function public.receita_mensal(date, date) from public, anon;
grant execute on function public.relatorio_diferenca(date, date) to authenticated;
grant execute on function public.receita_mensal(date, date) to authenticated;
