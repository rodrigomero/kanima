begin;
select plan(18);

select set_config('t.a', tests.criar_professor('profa')::text, true);
select set_config('t.b', tests.criar_professor('profb')::text, true);
insert into public.aluno (id, professor_id, nome, valor_aula) values
  ('a0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'Ana', 100),
  ('b0000000-0000-0000-0000-000000000001', current_setting('t.b')::uuid, 'Do B', 100);

select tests.entrar_como(current_setting('t.a')::uuid);

select set_config('t.pag', (public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 280, 3, tests.hoje(), 'Pix de dezembro')).id::text, true);
select is((select creditos from public.lancamento where id = current_setting('t.pag')::uuid), 3.00, 'pagamento: +3 créditos');
select is((select valor_pago from public.lancamento where id = current_setting('t.pag')::uuid), 280.00, 'valor_pago 280');
select is((select valor_nominal from public.lancamento where id = current_setting('t.pag')::uuid), 100.00, 'valor_nominal 100 (foto do dia)');
select is((select tipo::text from public.lancamento where id = current_setting('t.pag')::uuid), 'pagamento', 'tipo pagamento');
select set_config('t.pad', (public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 10, 1, tests.hoje())).id::text, true);
select is((select descricao from public.lancamento where id = current_setting('t.pad')::uuid), 'Pagamento', 'descrição padrão "Pagamento"');
select is((select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), 4.00, 'saldo soma os pagamentos');

select throws_ok($$select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 100, 1, tests.hoje() + 1)$$, null, 'A data do pagamento não pode ser no futuro.', 'data futura: erro');
select throws_ok($$select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 0, 1, tests.hoje())$$, null, 'O valor pago precisa ser maior que zero.', 'valor 0: erro');
select throws_ok($$select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 100, 0, tests.hoje())$$, null, 'Os créditos precisam ser maiores que zero.', 'créditos 0: erro');
select throws_ok(format($$select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 100, 1, tests.hoje(), null, '%s/x.pdf')$$, current_setting('t.b')), null, 'Comprovante inválido.', 'comprovante de outro professor: erro');
select lives_ok(format($$select public.registrar_pagamento('a0000000-0000-0000-0000-000000000001', 100, 1, tests.hoje(), null, '%s/x.pdf')$$, current_setting('t.a')), 'comprovante do próprio professor: ok');

select throws_ok($$select public.registrar_ajuste('a0000000-0000-0000-0000-000000000001', 1, tests.hoje(), '')$$, null, 'Informe o motivo do ajuste.', 'ajuste sem descrição: erro');
select set_config('t.aj', (public.registrar_ajuste('a0000000-0000-0000-0000-000000000001', -0.5, tests.hoje(), 'Aula de cortesia')).id::text, true);
select is((select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), 4.50, 'ajuste de −0,5 reduz o saldo (4 + 1 − 0,5)');

select set_config('t.est', (public.estornar_lancamento(current_setting('t.pag')::uuid)).id::text, true);
select is((select creditos from public.lancamento where id = current_setting('t.est')::uuid), -3.00, 'estorno de pagamento: −3');
select is((select estorno_de_id from public.lancamento where id = current_setting('t.est')::uuid), current_setting('t.pag')::uuid, 'estorno aponta o pagamento');
select throws_ok($$select public.estornar_lancamento(current_setting('t.pag')::uuid)$$, null, 'Este lançamento já foi estornado.', 'estornar de novo: erro');

select public.criar_aula('a0000000-0000-0000-0000-000000000001', ((tests.hoje() - 1) + time '10:00') at time zone 'America/Sao_Paulo', 60, 1, 'realizada');
select throws_ok($$select public.estornar_lancamento((select id from public.lancamento where tipo = 'aula'))$$, null, 'Lançamentos de aula se corrigem pela própria aula.', 'estornar lançamento de aula: erro');
select is((select count(*) from public.lancamento where tipo = 'ajuste' and estorno_de_id is null), 1::bigint, 'ajuste continua intacto');

select * from finish();
rollback;
