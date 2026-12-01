-- Etapa 2: gatilhos (plano, seção 4.3)

create function public.bloquear_alteracao_lancamento() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'Lançamentos não podem ser alterados nem apagados. Use estorno ou ajuste.';
end;
$$;

create trigger bloquear_alteracao_lancamento
  before update or delete on public.lancamento
  for each row execute function public.bloquear_alteracao_lancamento();

create function public.criar_professor_do_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.professor (id, nome, usuario, email, celular)
  values (
    new.id,
    new.raw_user_meta_data ->> 'nome',
    lower(btrim(new.raw_user_meta_data ->> 'usuario')),
    new.email,
    new.raw_user_meta_data ->> 'celular'
  );
  return new;
end;
$$;

create trigger criar_professor_do_usuario
  after insert on auth.users
  for each row execute function public.criar_professor_do_usuario();

create function public.sincronizar_email_professor() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.professor set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger sincronizar_email_professor
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.sincronizar_email_professor();

-- funções de gatilho não são para a API
revoke execute on function public.bloquear_alteracao_lancamento() from public, anon, authenticated;
revoke execute on function public.criar_professor_do_usuario() from public, anon, authenticated;
revoke execute on function public.sincronizar_email_professor() from public, anon, authenticated;
