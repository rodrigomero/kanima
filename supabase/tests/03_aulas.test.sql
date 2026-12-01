begin;
select plan(34);

select set_config('t.a', tests.criar_professor('profa')::text, true);
select set_config('t.b', tests.criar_professor('profb')::text, true);

insert into public.aluno (id, professor_id, nome, valor_aula, cobrar_falta) values
  ('a0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'Sem cobrar falta', 100, false),
  ('a0000000-0000-0000-0000-000000000002', current_setting('t.a')::uuid, 'Cobra falta', 100, true),
  ('b0000000-0000-0000-0000-000000000001', current_setting('t.b')::uuid, 'Do B', 100, false);
insert into public.horario (id, professor_id, aluno_id, dia_semana, hora_inicio, duracao_min, vigente_de, criado_em) values
  ('c0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000002', 3, '09:00', 60, tests.hoje() - 30, now() - interval '30 days');

select tests.entrar_como(current_setting('t.a')::uuid);

-- ===== Aula realizada, correções e estornos =====
select set_config('t.aula1', (public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() - 3) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1)).id::text, true);
select is((select count(*) from public.lancamento), 0::bigint, 'aula agendada não gera lançamento');

select public.registrar_aula(current_setting('t.aula1')::uuid, 'realizada', 'Dinossauros: T-Rex');
select is((select creditos from public.lancamento where aula_id = current_setting('t.aula1')::uuid), -1.00, 'realizada cria lançamento de −1');
select is((select data from public.lancamento where aula_id = current_setting('t.aula1')::uuid), tests.hoje() - 3, 'lançamento usa a data da aula');
select is((select valor_nominal from public.lancamento where aula_id = current_setting('t.aula1')::uuid), 100.00, 'valor_nominal é o valor_aula do aluno');
select is((select descricao from public.lancamento where aula_id = current_setting('t.aula1')::uuid), 'Aula de ' || to_char(tests.hoje() - 3, 'DD/MM'), 'descrição "Aula de DD/MM"');
select is((select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), -1.00, 'saldo cai 1');
select is((select conteudo from public.aula where id = current_setting('t.aula1')::uuid), 'Dinossauros: T-Rex', 'conteúdo gravado');

select public.registrar_aula(current_setting('t.aula1')::uuid, 'cancelada');
select is((select count(*) from public.lancamento where aula_id = current_setting('t.aula1')::uuid), 2::bigint, 'cancelar cria estorno (nada apagado)');
select is((select l.creditos from public.lancamento l where l.tipo = 'estorno' and l.aula_id = current_setting('t.aula1')::uuid), 1.00, 'estorno de +1');
select is((select l.estorno_de_id from public.lancamento l where l.tipo = 'estorno') , (select id from public.lancamento where tipo = 'aula'), 'estorno aponta o original');
select is((select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), 0.00, 'saldo volta');

select public.registrar_aula(current_setting('t.aula1')::uuid, 'realizada');
select is((select count(*) from public.lancamento where aula_id = current_setting('t.aula1')::uuid and tipo = 'aula'), 2::bigint, 'cancelada → realizada cria novo −1');
select is((select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), -1.00, 'saldo −1 de novo');

select public.registrar_aula(current_setting('t.aula1')::uuid, 'realizada', null, 2);
select is((select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), -2.00, 'corrigida para 2 créditos: saldo −2');
select is((select count(*) from public.lancamento where aula_id = current_setting('t.aula1')::uuid), 5::bigint, 'estorno do −1 e novo −2 (5 lançamentos no total)');

select public.registrar_aula(current_setting('t.aula1')::uuid, 'realizada');
select is((select count(*) from public.lancamento where aula_id = current_setting('t.aula1')::uuid), 5::bigint, 'registrar de novo sem mudança não cria lançamento');

-- 0,5 crédito
select public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() - 2) + time '10:00') at time zone 'America/Sao_Paulo', 30, 0.5, 'realizada');
select is((select creditos from public.lancamento where data = tests.hoje() - 2 and tipo = 'aula'), -0.50, 'realizada com 0,5: lançamento −0,5');

-- ===== Faltas =====
select public.criar_aula('a0000000-0000-0000-0000-000000000002', ((tests.hoje() - 4) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1, 'falta_aluno');
select is((select creditos from public.lancamento where data = tests.hoje() - 4), -1.00, 'falta com aluno que cobra falta: −1');
select public.criar_aula('a0000000-0000-0000-0000-000000000002', ((tests.hoje() - 5) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1, 'falta_aluno', null, null, false);
select is((select count(*) from public.lancamento where data = tests.hoje() - 5), 0::bigint, 'p_cobrar_falta = false: nenhum lançamento');
select public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() - 6) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1, 'falta_aluno', null, null, true);
select is((select creditos from public.lancamento where data = tests.hoje() - 6), -1.00, 'aluno não cobra, aula cobra: −1');
select public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() - 7) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1, 'falta_aluno');
select is((select count(*) from public.lancamento where data = tests.hoje() - 7), 0::bigint, 'aluno não cobra, sem preferência: nenhum');

-- ===== Dia futuro / hoje / remarcada =====
select set_config('t.amanha', (public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() + 1) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1)).id::text, true);
select throws_ok($$select public.registrar_aula(current_setting('t.amanha')::uuid, 'realizada')$$, null, 'Uma aula de um dia futuro não pode ser registrada.', 'registrar aula de amanhã como realizada: erro');
select lives_ok($$select public.registrar_aula(current_setting('t.amanha')::uuid, 'cancelada')$$, 'cancelar aula futura é permitido');
select set_config('t.hoje', (public.criar_aula('a0000000-0000-0000-0000-000000000001', (tests.hoje() + time '23:59') at time zone 'America/Sao_Paulo', 60, 1)).id::text, true);
select lives_ok($$select public.registrar_aula(current_setting('t.hoje')::uuid, 'realizada')$$, 'aula de hoje mais tarde pode ser registrada');

select set_config('t.futura', (public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() + 3) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1)).id::text, true);
select set_config('t.nova', (public.remarcar_aula(current_setting('t.futura')::uuid, ((tests.hoje() + 5) + time '11:00') at time zone 'America/Sao_Paulo', 'Viagem')).id::text, true);
select is((select status::text || ':' || (remarcada_para_id = current_setting('t.nova')::uuid)::text from public.aula where id = current_setting('t.futura')::uuid), 'remarcada:true', 'original vira remarcada ligada à nova');
select is((select status::text || ':' || (horario_id is null)::text from public.aula where id = current_setting('t.nova')::uuid), 'agendada:true', 'nova é agendada, sem horário');
select throws_ok($$select public.registrar_aula(current_setting('t.futura')::uuid, 'cancelada')$$, null, 'Esta aula foi remarcada. Altere a nova aula.', 'mexer em aula remarcada: erro');
select throws_ok($$select public.remarcar_aula(current_setting('t.futura')::uuid, now())$$, null, 'Só é possível remarcar uma aula agendada.', 'remarcar aula não agendada: erro');

-- a geração não recria a original remarcada
select public.gerar_aulas_agendadas(tests.hoje() + 28);
select set_config('t.serie', (select id::text from public.aula where horario_id is not null order by data_hora limit 1), true);
select public.remarcar_aula(current_setting('t.serie')::uuid, ((tests.hoje() + 6) + time '08:00') at time zone 'America/Sao_Paulo');
select is(public.gerar_aulas_agendadas(tests.hoje() + 28), 0, 'geração não recria a aula remarcada da série');
select is((select count(*) from public.aula where horario_id is not null and ocorrencia_em = (select ocorrencia_em from public.aula where id = current_setting('t.serie')::uuid)), 1::bigint, 'original continua sendo a única da ocorrência');

-- ===== criar_aula =====
select throws_ok($$select public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() + 2) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1, 'realizada')$$, null, 'Uma aula de um dia futuro não pode ser registrada.', 'criar realizada em dia futuro: erro');
select lives_ok($$select public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() - 10) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1, 'agendada')$$, 'agendada no passado é permitida');
select throws_ok($$select public.criar_aula('b0000000-0000-0000-0000-000000000001', now(), 60, 1)$$, null, 'Aluno não encontrado.', 'aluno de outro professor: erro');
select throws_ok($$select public.criar_aula('a0000000-0000-0000-0000-000000000001', now(), 60, 1, 'cancelada')$$, null, null, 'status cancelada não vale na criação');

select * from finish();
rollback;
