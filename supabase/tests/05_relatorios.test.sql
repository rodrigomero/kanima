begin;
select plan(11);

select set_config('t.a', tests.criar_professor('profa')::text, true);
select set_config('t.b', tests.criar_professor('profb')::text, true);
insert into public.aluno (id, professor_id, nome, valor_aula) values
  ('a0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'Ana', 100),
  ('a0000000-0000-0000-0000-000000000002', current_setting('t.a')::uuid, 'Bruno', 100),
  ('b0000000-0000-0000-0000-000000000001', current_setting('t.b')::uuid, 'Do B', 100);
insert into public.lancamento (professor_id, aluno_id, tipo, creditos, valor_pago, valor_nominal, data) values
  (current_setting('t.b')::uuid, 'b0000000-0000-0000-0000-000000000001', 'pagamento', 1, 999, 100, '2026-01-10');

select tests.entrar_como(current_setting('t.a')::uuid);

select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 280, 3, '2026-01-10');
select public.registrar_pagamento('a0000000-0000-0000-0000-000000000002', 320, 3, '2026-01-12');
select set_config('t.estornado', (public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 50, 1, '2026-01-15')).id::text, true);
select public.estornar_lancamento(current_setting('t.estornado')::uuid);
select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 70, 1, '2026-03-01');

select is((select diferenca from public.relatorio_diferenca('2026-01-01', '2026-01-31') where aluno_nome = 'Ana'), -20.00, 'R$ 280 por 3 créditos a R$ 100: −20');
select is((select diferenca from public.relatorio_diferenca('2026-01-01', '2026-01-31') where aluno_nome = 'Bruno'), 20.00, 'R$ 320 por 3 créditos: +20');
select is((select pagamentos from public.relatorio_diferenca('2026-01-01', '2026-01-31') where aluno_nome = 'Ana'), 1, 'pagamento estornado não entra');
select is((select valor_recebido from public.relatorio_diferenca('2026-01-01', '2026-01-31') where aluno_nome = 'Ana'), 280.00, 'valor recebido sem o estornado');
select is((select valor_esperado from public.relatorio_diferenca('2026-01-01', '2026-01-31') where aluno_nome = 'Ana'), 300.00, 'valor esperado = créditos × nominal');
select is((select count(*) from public.relatorio_diferenca('2026-01-01', '2026-01-31')), 2::bigint, 'pagamento fora do período e de outro professor não entram');
select is((select array_agg(aluno_nome order by ordinality) from public.relatorio_diferenca('2026-01-01', '2026-12-31') with ordinality), array['Ana', 'Bruno'], 'ordenado por nome');

-- virada de mês
select public.registrar_pagamento('a0000000-0000-0000-0000-000000000002', 100, 1, '2026-04-30');
select public.registrar_pagamento('a0000000-0000-0000-0000-000000000002', 100, 1, '2026-05-01');
select is((select count(*) from public.receita_mensal('2026-04-01', '2026-05-31')), 2::bigint, '30/04 e 01/05 caem em meses diferentes');
select is((select array_agg(mes order by mes) from public.receita_mensal('2026-01-01', '2026-12-31')), array['2026-01-01', '2026-03-01', '2026-04-01', '2026-05-01']::date[], 'receita_mensal agrupa pelo primeiro dia do mês, em ordem');
select is((select valor_recebido from public.receita_mensal('2026-01-01', '2026-12-31') where mes = '2026-01-01'), 600.00, 'janeiro: 280 + 320 (estornado fora)');
select is((select diferenca from public.receita_mensal('2026-01-01', '2026-12-31') where mes = '2026-01-01'), 0.00, 'diferença do mês: −20 + 20');

select * from finish();
rollback;
