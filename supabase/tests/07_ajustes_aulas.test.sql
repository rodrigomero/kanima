begin;
select plan(4);

select set_config('t.a', tests.criar_professor('profa')::text, true);
insert into public.aluno (id, professor_id, nome, valor_aula, cobrar_falta) values
  ('a0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'Aluno', 100, true);
select tests.entrar_como(current_setting('t.a')::uuid);

select set_config('t.aula', (public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() - 2) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1)).id::text, true);

-- falta com motivo, depois realizada: motivo some
select public.registrar_aula(current_setting('t.aula')::uuid, 'falta_aluno', null, null, 'Doença', true);
select is((select motivo from public.aula where id = current_setting('t.aula')::uuid), 'Doença', 'falta guarda o motivo');
select public.registrar_aula(current_setting('t.aula')::uuid, 'realizada');
select is((select motivo from public.aula where id = current_setting('t.aula')::uuid), null, 'realizada deixa o motivo nulo');
select is((select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), -1.00, 'saldo continua certo após falta cobrada → realizada');

-- cancelada guarda o motivo informado
select public.registrar_aula(current_setting('t.aula')::uuid, 'cancelada', null, null, 'Feriado');
select is((select motivo from public.aula where id = current_setting('t.aula')::uuid), 'Feriado', 'cancelada guarda o motivo');

select * from finish();
rollback;
