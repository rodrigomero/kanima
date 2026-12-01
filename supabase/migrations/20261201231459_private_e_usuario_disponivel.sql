-- Etapa 2: schema private, private.hoje() e usuario_disponivel (plano, seções 5.1 e 5.3)

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create function private.hoje() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Sao_Paulo')::date
$$;
revoke all on function private.hoje() from public, anon, authenticated;

create function public.usuario_disponivel(p_usuario text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare
  v_usuario text := lower(btrim(p_usuario));
begin
  if v_usuario is null or v_usuario !~ '^[a-z0-9]{3,30}$' then
    return false;
  end if;
  return not exists (select 1 from public.professor where usuario = v_usuario);
end;
$$;
revoke execute on function public.usuario_disponivel(text) from public;
grant execute on function public.usuario_disponivel(text) to anon, authenticated;
