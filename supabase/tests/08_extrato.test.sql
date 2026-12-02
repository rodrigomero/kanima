begin;
select plan(9);

select set_config('t.a', tests.criar_professor('profa')::text, true);
select set_config('t.b', tests.criar_professor('profb')::text, true);
insert into public.aluno (id, professor_id, nome, valor_aula) values
  ('a0000000-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'Ana', 100),
  ('b0000000-0000-0000-0000-000000000001', current_setting('t.b')::uuid, 'Do B', 100);

-- Exemplo de extrato do docs/banco.md (aula a R$ 100)
insert into public.lancamento (id, professor_id, aluno_id, tipo, creditos, valor_pago, valor_nominal, data, descricao) values
  ('11111111-0000-0000-0000-000000000001', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'pagamento', 3, 280, 100, '2026-11-05', 'Pix'),
  ('11111111-0000-0000-0000-000000000002', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'aula', -1, null, 100, '2026-11-07', 'Aula de 07/11'),
  ('11111111-0000-0000-0000-000000000003', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'aula', -1, null, 100, '2026-11-12', 'Aula de 12/11'),
  ('11111111-0000-0000-0000-000000000005', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'aula', -1, null, 100, '2026-11-19', 'Aula de 19/11'),
  ('11111111-0000-0000-0000-000000000006', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'aula', -1, null, 100, '2026-11-21', 'Aula de 21/11'),
  ('11111111-0000-0000-0000-000000000007', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'aula', -1, null, 100, '2026-11-26', 'Aula de 26/11');
insert into public.lancamento (id, professor_id, aluno_id, tipo, creditos, estorno_de_id, valor_nominal, data, descricao) values
  ('11111111-0000-0000-0000-000000000004', current_setting('t.a')::uuid, 'a0000000-0000-0000-0000-000000000001', 'estorno', 1, '11111111-0000-0000-0000-000000000003', 100, '2026-11-14', 'Estorno: Aula de 12/11');
insert into public.lancamento (professor_id, aluno_id, tipo, creditos, valor_pago, valor_nominal, data) values
  (current_setting('t.b')::uuid, 'b0000000-0000-0000-0000-000000000001', 'pagamento', 5, 500, 100, '2026-11-01');

select tests.entrar_como(current_setting('t.a')::uuid);

select results_eq(
  $$select saldo_apos from public.extrato_aluno order by data, criado_em, id$$,
  $$values (3.00::numeric), (2.00), (1.00), (2.00), (1.00), (0.00), (-1.00)$$,
  'saldo após bate com o exemplo de extrato do banco.md (3, 2, 1, 2, 1, 0, −1)'
);
select is((select saldo_apos from public.extrato_aluno order by data desc, criado_em desc, id desc limit 1),
          (select saldo from public.saldo_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'),
          'o último saldo após é o saldo da view saldo_aluno');
select is((select estornado from public.extrato_aluno where id = '11111111-0000-0000-0000-000000000003'), true, 'lançamento com estorno aparece como estornado');
select is((select estornado from public.extrato_aluno where id = '11111111-0000-0000-0000-000000000002'), false, 'lançamento sem estorno não é estornado');
select is((select valor_esperado from public.extrato_aluno where id = '11111111-0000-0000-0000-000000000001'), 300.00, 'pagamento: valor esperado = créditos × nominal');
select is((select valor_esperado from public.extrato_aluno where id = '11111111-0000-0000-0000-000000000002'), null, 'aula: valor esperado nulo');
select is((select count(*) from public.extrato_aluno), 7::bigint, 'não vê lançamentos de outro professor');
select is((select saldo_apos from public.extrato_aluno where id = '11111111-0000-0000-0000-000000000004'), 2.00, 'saldo após do estorno (14/11)');

select tests.sair();
select tests.entrar_como(current_setting('t.b')::uuid);
select is((select count(*) from public.extrato_aluno where aluno_id = 'a0000000-0000-0000-0000-000000000001'), 0::bigint, 'o outro professor não vê o extrato da Ana');

select * from finish();
rollback;
