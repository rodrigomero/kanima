begin;
select plan(28);

select set_config('t.a', tests.criar_professor('profa')::text, true);
select set_config('t.b', tests.criar_professor('profb')::text, true);

insert into public.aluno (id, professor_id, nome, valor_aula, ativo) values
  ('a0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'Ana', 100, true),
  ('a0000000-0000-0000-0000-000000000002', current_setting('t.a')::uuid, 'Inativo', 100, false),
  ('a0000000-0000-0000-0000-000000000003', current_setting('t.a')::uuid, 'Vigência', 100, true),
  ('a0000000-0000-0000-0000-000000000004', current_setting('t.a')::uuid, 'Criado', 100, true),
  ('a0000000-0000-0000-0000-000000000005', current_setting('t.a')::uuid, 'Dois dias', 100, true),
  ('a0000000-0000-0000-0000-000000000006', current_setting('t.a')::uuid, 'Alterar', 100, true),
  ('a0000000-0000-0000-0000-000000000007', current_setting('t.a')::uuid, 'Encerrar', 100, true),
  ('b0000000-0000-0000-0000-000000000001', current_setting('t.b')::uuid, 'Do B', 100, true);

-- Horários inseridos como postgres (com criado_em controlado) para os cenários de geração
insert into public.horario (id, professor_id, aluno_id, dia_semana, hora_inicio, duracao_min, creditos, vigente_de, vigente_ate, criado_em) values
  ('c0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 2, '15:00', 60, 1, tests.hoje() - 60, null, now() - interval '60 days'),
  ('c0000000-0000-0000-0000-000000000002', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000002', 2, '15:00', 60, 1, tests.hoje() - 60, null, now() - interval '60 days'),
  ('c0000000-0000-0000-0000-000000000003', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000003', 3, '10:00', 60, 1, tests.hoje() - 60, tests.hoje() + 7, now() - interval '60 days'),
  ('c0000000-0000-0000-0000-000000000004', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000003', 4, '10:00', 60, 1, tests.hoje() + 10, null, now() - interval '60 days'),
  ('c0000000-0000-0000-0000-000000000005', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000004',
     extract(dow from tests.hoje())::smallint, '00:00', 60, 1, tests.hoje() - 60, null, now()),
  ('c0000000-0000-0000-0000-000000000006', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000006', 2, '15:00', 60, 1, tests.hoje() - 60, null, now() - interval '60 days'),
  ('c0000000-0000-0000-0000-000000000007', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000007', 2, '15:00', 60, 1, tests.hoje() - 60, null, now() - interval '60 days');

select tests.entrar_como(current_setting('t.a')::uuid);

-- ===== Geração =====
select ok(public.gerar_aulas_agendadas(tests.hoje() + 28) > 0, 'geração cria aulas');

select is((select count(*) from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000001'
            and extract(dow from data_hora at time zone 'America/Sao_Paulo') <> 2), 0::bigint,
          'horário de terça gera só terças');
select is((select count(distinct extract(hour from data_hora at time zone 'UTC')) from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000001'),
          1::bigint, 'todas na mesma hora UTC');
select is((select min(extract(hour from data_hora at time zone 'UTC'))::int from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000001'),
          18, '15h em São Paulo = 18:00 UTC');
select ok((select max((data_hora at time zone 'America/Sao_Paulo')::date) from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000001') <= tests.hoje() + 28,
          'não passa da data pedida');
select ok((select count(*) from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000001') between 4 and 5,
          'cerca de 4 terças em 4 semanas');

select is(public.gerar_aulas_agendadas(tests.hoje() + 28), 0, 'segunda chamada não duplica');
select is((select count(*) from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000002'), 0::bigint, 'aluno inativo não gera');
select ok((select max((ocorrencia_em at time zone 'America/Sao_Paulo')::date) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000003') <= tests.hoje() + 7,
          'não gera depois de vigente_ate');
select ok((select min((ocorrencia_em at time zone 'America/Sao_Paulo')::date) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000004') >= tests.hoje() + 10,
          'não gera antes de vigente_de');
select is((select count(*) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000005' and ocorrencia_em < now() - interval '1 second'),
          0::bigint, 'não gera ocorrência anterior ao criado_em do horário');
select throws_ok($$select public.gerar_aulas_agendadas(tests.hoje() - 1)$$, null, 'A data limite não pode ser anterior a hoje.', 'data no passado é recusada');
select ok((select max((data_hora at time zone 'America/Sao_Paulo')::date) from public.aula) <= tests.hoje() + 56, 'limite de 56 dias');
select public.gerar_aulas_agendadas(tests.hoje() + 400);
select ok((select max((data_hora at time zone 'America/Sao_Paulo')::date) from public.aula) <= tests.hoje() + 56, 'p_ate muito distante é limitado a 56 dias');

-- ===== criar_horarios =====
select is((select count(*) from public.criar_horarios('a0000000-0000-0000-0000-000000000005', array[2,4]::smallint[], '15:00', 60::smallint, 1, tests.hoje())),
          2::bigint, 'criar_horarios {2,4} cria dois horários');
select is((select count(distinct extract(dow from data_hora at time zone 'America/Sao_Paulo')) from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000005'),
          2::bigint, 'e gera aulas dos dois dias');
select ok((select max((data_hora at time zone 'America/Sao_Paulo')::date) from public.aula where aluno_id = 'a0000000-0000-0000-0000-000000000005') <= tests.hoje() + 28,
          'nas próximas 4 semanas');
select throws_ok($$select * from public.criar_horarios('a0000000-0000-0000-0000-000000000005', array[7]::smallint[], '15:00', 60::smallint, 1, tests.hoje())$$, null, null, 'recusa dia 7');
select throws_ok($$select * from public.criar_horarios('a0000000-0000-0000-0000-000000000005', array[]::smallint[], '15:00', 60::smallint, 1, tests.hoje())$$, null, 'Escolha pelo menos um dia da semana.', 'recusa lista vazia');
select throws_ok($$select * from public.criar_horarios('b0000000-0000-0000-0000-000000000001', array[2]::smallint[], '15:00', 60::smallint, 1, tests.hoje())$$, null, 'Aluno não encontrado.', 'recusa aluno de outro professor');

-- ===== alterar_horario =====
-- aula passada realizada e aula passada agendada da série (como postgres)
select tests.sair();
insert into public.aula (id, professor_id, aluno_id, data_hora, status, horario_id, ocorrencia_em) values
  ('d0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000006',
   (((tests.hoje() - 14) + time '15:00') at time zone 'America/Sao_Paulo'), 'realizada', 'c0000000-0000-0000-0000-000000000006',
   (((tests.hoje() - 14) + time '15:00') at time zone 'America/Sao_Paulo')),
  ('d0000000-0000-0000-0000-000000000002', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000006',
   (((tests.hoje() - 7) + time '15:00') at time zone 'America/Sao_Paulo'), 'agendada', 'c0000000-0000-0000-0000-000000000006',
   (((tests.hoje() - 7) + time '15:00') at time zone 'America/Sao_Paulo'));
select tests.entrar_como(current_setting('t.a')::uuid);
select public.gerar_aulas_agendadas(tests.hoje() + 28);
select ok(public.alterar_horario('c0000000-0000-0000-0000-000000000006', 4::smallint, '16:00', 60::smallint, 1) > 0, 'alterar_horario devolve aulas ajustadas');
select is((select count(*) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000006' and status = 'agendada' and data_hora >= now()
            and (extract(dow from data_hora at time zone 'America/Sao_Paulo') <> 4 or extract(hour from data_hora at time zone 'UTC') <> 19)),
          0::bigint, 'aulas futuras agora são às quintas, 16h (19:00 UTC)');
select is((select count(*) from public.aula where id in ('d0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000002')
            and extract(dow from data_hora at time zone 'America/Sao_Paulo') = extract(dow from tests.hoje()) and extract(hour from data_hora at time zone 'UTC') = 18),
          2::bigint, 'aula realizada e aula passada ficam intactas');
select is(public.gerar_aulas_agendadas(tests.hoje() + 28), 0, 'próxima geração não duplica');

-- ===== encerrar_horario =====
select public.gerar_aulas_agendadas(tests.hoje() + 28);
select set_config('t.total', (select count(*) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000007')::text, true);
select set_config('t.depois', (select count(*) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000007' and (data_hora at time zone 'America/Sao_Paulo')::date > tests.hoje() + 7)::text, true);
select is(public.encerrar_horario('c0000000-0000-0000-0000-000000000007', tests.hoje() + 7)::text, current_setting('t.depois'), 'encerrar cancela as agendadas depois da data');
select is((select count(*) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000007' and status = 'cancelada' and motivo = 'Professor: horário fixo encerrado')::text,
          current_setting('t.depois'), 'com o motivo certo');
select is((select count(*) from public.aula where horario_id = 'c0000000-0000-0000-0000-000000000007')::text, current_setting('t.total'), 'nada é apagado');
select throws_ok($$select public.encerrar_horario('c0000000-0000-0000-0000-000000000007', tests.hoje() - 61)$$, null, 'A última aula não pode ser antes do início do horário.', 'data antes do início é recusada');

select * from finish();
rollback;
