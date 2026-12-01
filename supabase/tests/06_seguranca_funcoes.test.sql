begin;
select plan(17);

select set_config('t.a', tests.criar_professor('profa')::text, true);
select set_config('t.b', tests.criar_professor('profb')::text, true);
insert into public.aluno (id, professor_id, nome, valor_aula) values
  ('a0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'Ana', 100);
insert into public.horario (id, professor_id, aluno_id, dia_semana, hora_inicio, duracao_min, vigente_de)
  values ('c0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 2, '15:00', 60, tests.hoje());
insert into public.aula (id, professor_id, aluno_id, data_hora) values
  ('d0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', now() + interval '2 days');
insert into public.lancamento (id, professor_id, aluno_id, tipo, creditos, valor_pago, valor_nominal, data) values
  ('e0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'pagamento', 1, 100, 100, tests.hoje());

-- ===== Professor B usando ids do professor A =====
select tests.entrar_como(current_setting('t.b')::uuid);
select throws_ok($$select * from public.criar_horarios('a0000000-0000-0000-0000-000000000001', array[2]::smallint[], '15:00', 60::smallint, 1, tests.hoje())$$, null, 'Aluno não encontrado.', 'criar_horarios');
select throws_ok($$select public.alterar_horario('c0000000-0000-0000-0000-000000000001', 3::smallint, '15:00', 60::smallint, 1)$$, null, 'Horário não encontrado.', 'alterar_horario');
select throws_ok($$select public.encerrar_horario('c0000000-0000-0000-0000-000000000001', tests.hoje() + 1)$$, null, 'Horário não encontrado.', 'encerrar_horario');
select throws_ok($$select public.criar_aula('a0000000-0000-0000-0000-000000000001', now(), 60, 1)$$, null, 'Aluno não encontrado.', 'criar_aula');
select throws_ok($$select public.registrar_aula('d0000000-0000-0000-0000-000000000001', 'cancelada')$$, null, 'Aula não encontrada.', 'registrar_aula');
select throws_ok($$select public.remarcar_aula('d0000000-0000-0000-0000-000000000001', now())$$, null, 'Aula não encontrada.', 'remarcar_aula');
select throws_ok($$select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 10, 1, tests.hoje())$$, null, 'Aluno não encontrado.', 'registrar_pagamento');
select throws_ok($$select public.registrar_ajuste('a0000000-0000-0000-0000-000000000001', 1, tests.hoje(), 'x')$$, null, 'Aluno não encontrado.', 'registrar_ajuste');
select throws_ok($$select public.estornar_lancamento('e0000000-0000-0000-0000-000000000001')$$, null, 'Lançamento não encontrado.', 'estornar_lancamento');
select is((select count(*) from public.relatorio_diferenca('2000-01-01', '2100-01-01')), 0::bigint, 'relatorio_diferenca não vê dados de outro professor');
select is((select count(*) from public.receita_mensal('2000-01-01', '2100-01-01')), 0::bigint, 'receita_mensal não vê dados de outro professor');
select is(public.gerar_aulas_agendadas(tests.hoje() + 28), 0, 'gerar_aulas_agendadas só enxerga os próprios horários');
select tests.sair();

-- ===== anon =====
select is((select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public'
              and p.proname in ('gerar_aulas_agendadas', 'criar_horarios', 'alterar_horario', 'encerrar_horario', 'criar_aula',
                                'registrar_aula', 'remarcar_aula', 'registrar_pagamento', 'registrar_ajuste', 'estornar_lancamento',
                                'relatorio_diferenca', 'receita_mensal')
              and has_function_privilege('anon', p.oid, 'execute')), 0::bigint, 'anon não executa nenhuma função de regra');
select is((select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname = 'usuario_disponivel' and has_function_privilege('anon', p.oid, 'execute')), 1::bigint, 'anon executa usuario_disponivel');
select is((select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.prosecdef and not ('search_path=""' = any(coalesce(p.proconfig, '{}'::text[])))), 0::bigint, 'toda função security definer tem search_path vazio');
select tests.entrar_como(current_setting('t.a')::uuid);
select tests.sair();
set local role anon;
select throws_ok($$select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 10, 1, current_date)$$, '42501', null, 'anon chamando registrar_pagamento: permissão negada');
select throws_ok($$select public.gerar_aulas_agendadas(current_date)$$, '42501', null, 'anon chamando gerar_aulas_agendadas: permissão negada');
reset role;
select * from finish();
rollback;
