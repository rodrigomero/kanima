-- SOMENTE auxiliares de teste locais (nunca vai para migration nem para a nuvem).

create extension if not exists pgtap with schema extensions;

create schema if not exists tests;

-- Cria um professor pelo caminho real (insert em auth.users dispara o gatilho de cadastro).
create or replace function tests.criar_professor(p_usuario text) returns uuid
language plpgsql as $$
declare
  v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values (v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          p_usuario || '@teste.local',
          jsonb_build_object('nome', 'Professor ' || p_usuario, 'usuario', p_usuario),
          now(), now());
  return v_id;
end;
$$;

-- Passa a agir como o professor logado (papel authenticated + claims do JWT).
create or replace function tests.entrar_como(p_id uuid) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_id, 'role', 'authenticated')::text, true);
  set local role authenticated;
end;
$$;

-- Volta para o papel postgres e limpa as claims.
create or replace function tests.sair() returns void
language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '', true);
end;
$$;

grant usage on schema tests to anon, authenticated;
grant execute on all functions in schema tests to anon, authenticated;

-- "Hoje" em São Paulo, chamável pelos testes mesmo logados como authenticated (private.hoje() não é).
create or replace function tests.hoje() returns date
language sql stable as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;
grant execute on function tests.hoje() to anon, authenticated;
