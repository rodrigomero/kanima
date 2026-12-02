begin;
select plan(60);

-- ===== Estrutura =====
select has_table('public', t, 'tabela ' || t)
  from unnest(array['professor','responsavel','aluno','horario','aula','lancamento']) t;
select has_type('public', 'status_aula', 'enum status_aula');
select has_type('public', 'tipo_lancamento', 'enum tipo_lancamento');
select has_view('public', 'saldo_aluno', 'view saldo_aluno');
select ok((select relrowsecurity from pg_class where oid = ('public.' || t)::regclass), 'RLS ligado em ' || t)
  from unnest(array['professor','responsavel','aluno','horario','aula','lancamento']) t;

select is((select public from storage.buckets where id = 'comprovantes'), false, 'bucket comprovantes é privado');
select is((select file_size_limit from storage.buckets where id = 'comprovantes'), 5242880::bigint, 'bucket limita a 5 MB');
select is((select count(*) from pg_policies where schemaname = 'public' and tablename in ('aula','horario','lancamento') and cmd <> 'SELECT'), 0::bigint, 'nenhuma política de escrita em aula, horario e lancamento');
select is((select reloptions::text from pg_class where oid = 'public.saldo_aluno'::regclass), '{security_invoker=true}', 'view com security_invoker');

-- ===== Cadastro =====
select set_config('t.a', tests.criar_professor('profteste')::text, true);
select set_config('t.b', tests.criar_professor('maria')::text, true);

select is((select usuario from public.professor where id = current_setting('t.a')::uuid), 'profteste', 'cadastro cria o professor');
select is((select email from public.professor where id = current_setting('t.a')::uuid), 'profteste@teste.local', 'e-mail copiado');

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data)
values (gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'carlos@teste.local', '{"nome":"Carlos","usuario":"  Carlos "}');
select is((select usuario from public.professor where email = 'carlos@teste.local'), 'carlos',
          'usuário normalizado para minúsculas e sem espaços');

select throws_ok($$select tests.criar_professor('Davi!')$$, null, null, 'usuário com símbolo falha');
select throws_ok($$select tests.criar_professor('ab')$$, null, null, 'usuário curto falha');
select throws_ok($$select tests.criar_professor('profteste')$$, null, null, 'usuário repetido falha');
select throws_ok($$select tests.criar_professor('PROFTESTE')$$, null, null, 'usuário repetido em maiúsculas falha');

-- Dados do professor A
insert into public.responsavel (id, professor_id, nome) values
  ('11111111-1111-1111-1111-111111111111', current_setting('t.a')::uuid, 'Resp A'),
  ('22222222-2222-2222-2222-222222222222', current_setting('t.b')::uuid, 'Resp B');
insert into public.aluno (id, professor_id, responsavel_id, nome, valor_aula) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'Aluno A', 100),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', current_setting('t.b')::uuid, '22222222-2222-2222-2222-222222222222', 'Aluno B', 100);
insert into public.aula (id, professor_id, aluno_id, data_hora) values
  ('a0000000-0000-0000-0000-00000000000a', current_setting('t.a')::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', now()),
  ('b0000000-0000-0000-0000-00000000000b', current_setting('t.b')::uuid, 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', now());
insert into public.lancamento (id, professor_id, aluno_id, tipo, creditos, valor_pago, data) values
  ('a1000000-0000-0000-0000-00000000000a', current_setting('t.a')::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'pagamento', 3, 280, current_date),
  ('b1000000-0000-0000-0000-00000000000b', current_setting('t.b')::uuid, 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'pagamento', 2, 200, current_date);
insert into public.horario (professor_id, aluno_id, dia_semana, hora_inicio, duracao_min)
  values (current_setting('t.b')::uuid, 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 2, '15:00', 60);

-- ===== Isolamento e escrita (como professor A) =====
select tests.entrar_como(current_setting('t.a')::uuid);

select is((select count(*) from public.aluno), 1::bigint, 'A vê só o próprio aluno');
select is((select count(*) from public.responsavel), 1::bigint, 'A vê só o próprio responsável');
select is((select count(*) from public.aula), 1::bigint, 'A vê só a própria aula');
select is((select count(*) from public.lancamento), 1::bigint, 'A vê só o próprio lançamento');
select is((select count(*) from public.horario), 0::bigint, 'A não vê horário de B');
select is((select count(*) from public.saldo_aluno), 1::bigint, 'A vê só o próprio saldo');
select is((select count(*) from public.professor where id = current_setting('t.b')::uuid), 0::bigint, 'A não lê a linha de B');

select throws_ok(
  $$insert into public.aluno (nome, valor_aula, responsavel_id) values ('X', 1, '22222222-2222-2222-2222-222222222222')$$,
  '23503', null, 'aluno com responsável de B é recusado pela chave composta');

select throws_ok($$insert into public.aula (aluno_id, data_hora) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', now())$$,
  '42501', null, 'insert direto em aula é bloqueado');
select throws_ok($$insert into public.horario (aluno_id, dia_semana, hora_inicio, duracao_min) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 1, '10:00', 60)$$,
  '42501', null, 'insert direto em horario é bloqueado');
select throws_ok($$insert into public.lancamento (aluno_id, tipo, creditos, valor_pago, data) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'pagamento', 1, 1, current_date)$$,
  '42501', null, 'insert direto em lancamento é bloqueado');

-- delete e update sem política: sem erro, mas nada muda
-- (as contagens olham só os professores do teste, para passar também com a demonstração carregada)
delete from public.aluno;
delete from public.responsavel;
update public.aluno set nome = 'Hackeado' where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
update public.aula set conteudo = 'x';

select tests.sair();
select is((select count(*) from public.aluno where professor_id in (current_setting('t.a')::uuid, current_setting('t.b')::uuid)), 2::bigint, 'delete em aluno não apagou nada');
select is((select count(*) from public.responsavel where professor_id in (current_setting('t.a')::uuid, current_setting('t.b')::uuid)), 2::bigint, 'delete em responsável não apagou nada');
select is((select nome from public.aluno where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'), 'Aluno B', 'update em aluno de B não teve efeito');
select is((select count(*) from public.aula where conteudo = 'x'), 0::bigint, 'update direto em aula não teve efeito');

-- ===== Anônimo =====
select tests.entrar_como(current_setting('t.a')::uuid);
set local role anon;
select throws_ok($$select count(*) from public.aluno$$, '42501', null, 'anon não lê aluno');
select throws_ok($$select count(*) from public.saldo_aluno$$, '42501', null, 'anon não lê saldo');
select tests.sair();

-- ===== Professor edita a própria linha =====
select tests.entrar_como(current_setting('t.a')::uuid);
update public.professor set nome = 'Davi Novo', celular = '11999999999' where id = current_setting('t.a')::uuid;
select is((select celular from public.professor where id = current_setting('t.a')::uuid), '11999999999', 'professor muda o próprio celular');
select throws_ok($$update public.professor set email = 'x@y.z'$$, '42501', null, 'professor não muda o e-mail');
select throws_ok($$update public.professor set id = gen_random_uuid()$$, '42501', null, 'professor não muda o id');
update public.professor set nome = 'Invasor' where id = (select id from public.professor where usuario = 'maria');
select tests.sair();
select is((select nome from public.professor where usuario = 'maria'), 'Professor maria', 'professor não muda a linha do outro');

-- ===== Imutabilidade (até como postgres) =====
select throws_ok($$update public.lancamento set descricao = 'x'$$, null,
  'Lançamentos não podem ser alterados nem apagados. Use estorno ou ajuste.', 'update em lançamento falha como postgres');
select throws_ok($$delete from public.lancamento$$, null,
  'Lançamentos não podem ser alterados nem apagados. Use estorno ou ajuste.', 'delete em lançamento falha como postgres');

-- ===== Restrições =====
select throws_ok($$insert into public.lancamento (professor_id, aluno_id, tipo, creditos, data) values (current_setting('t.a')::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'pagamento', 1, current_date)$$,
  null, null, 'pagamento sem valor_pago falha');
select throws_ok(format($$insert into public.lancamento (professor_id, aluno_id, tipo, creditos, data) values (%L, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'estorno', -1, current_date)$$, current_setting('t.a')::uuid),
  '23514', null, 'estorno sem estorno_de_id falha');
select throws_ok(format($$insert into public.lancamento (professor_id, aluno_id, tipo, creditos, data) values (%L, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'ajuste', 0, current_date)$$, current_setting('t.a')::uuid),
  '23514', null, 'creditos = 0 falha');

insert into public.lancamento (professor_id, aluno_id, tipo, creditos, estorno_de_id, data)
  values (current_setting('t.a')::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'estorno', -3, 'a1000000-0000-0000-0000-00000000000a', current_date);
select throws_ok(format($$insert into public.lancamento (professor_id, aluno_id, tipo, creditos, estorno_de_id, data) values (%L, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'estorno', -3, 'a1000000-0000-0000-0000-00000000000a', current_date)$$, current_setting('t.a')::uuid),
  '23505', null, 'dois estornos do mesmo lançamento falham');

-- ===== Saldo =====
insert into public.aluno (id, professor_id, nome, valor_aula) values
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', current_setting('t.a')::uuid, 'Aluno Saldo', 100),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', current_setting('t.a')::uuid, 'Aluno Zero', 100);
insert into public.lancamento (professor_id, aluno_id, tipo, creditos, valor_pago, data) values
  (current_setting('t.a')::uuid, 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'pagamento', 3, 300, current_date);
insert into public.lancamento (professor_id, aluno_id, tipo, creditos, data) values
  (current_setting('t.a')::uuid, 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'aula', -1, current_date),
  (current_setting('t.a')::uuid, 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'aula', -0.5, current_date);
select is((select saldo from public.saldo_aluno where aluno_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'), 1.5::numeric, 'saldo: +3 -1 -0,5 = 1,5');
select is((select saldo from public.saldo_aluno where aluno_id = 'dddddddd-dddd-dddd-dddd-dddddddddddd'), 0::numeric, 'aluno sem lançamentos tem saldo 0');

-- ===== usuario_disponivel =====
set local role anon;
select is(public.usuario_disponivel('profteste'), false, 'usuário existente indisponível (anon)');
select is(public.usuario_disponivel('PROFTESTE'), false, 'usuário existente em maiúsculas indisponível');
select is(public.usuario_disponivel('Davi!'), false, 'formato inválido indisponível');
select is(public.usuario_disponivel('livre123'), true, 'usuário livre disponível');
reset role;

-- ===== Trigger de e-mail =====
update auth.users set email = 'profteste.novo@teste.local' where id = current_setting('t.a')::uuid;
select is((select email from public.professor where id = current_setting('t.a')::uuid), 'profteste.novo@teste.local', 'e-mail do professor sincronizado');

select * from finish();
rollback;
