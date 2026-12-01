-- Etapa 3: pagamentos, ajustes e estornos (plano, seção 5.3; regras 2 e 5)

create function public.registrar_pagamento(
  p_aluno_id uuid,
  p_valor_pago numeric,
  p_creditos numeric,
  p_data date,
  p_descricao text default null,
  p_comprovante_path text default null
) returns public.lancamento
language plpgsql security definer set search_path = '' as $$
declare
  v_prof  uuid := auth.uid();
  v_aluno public.aluno;
  v_l     public.lancamento;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  select * into v_aluno from public.aluno where id = p_aluno_id and professor_id = v_prof;
  if not found then
    raise exception 'Aluno não encontrado.';
  end if;
  if p_valor_pago is null or p_valor_pago <= 0 then
    raise exception 'O valor pago precisa ser maior que zero.';
  end if;
  if p_creditos is null or p_creditos <= 0 then
    raise exception 'Os créditos precisam ser maiores que zero.';
  end if;
  if p_data is null or p_data > private.hoje() then
    raise exception 'A data do pagamento não pode ser no futuro.';
  end if;
  if p_comprovante_path is not null and left(p_comprovante_path, length(v_prof::text) + 1) <> v_prof::text || '/' then
    raise exception 'Comprovante inválido.';
  end if;

  insert into public.lancamento (professor_id, aluno_id, tipo, creditos, valor_pago, valor_nominal, data, descricao, comprovante_url)
  values (v_prof, p_aluno_id, 'pagamento', p_creditos, p_valor_pago, v_aluno.valor_aula, p_data,
          coalesce(nullif(btrim(p_descricao), ''), 'Pagamento'), p_comprovante_path)
  returning * into v_l;
  return v_l;
end;
$$;

create function public.registrar_ajuste(
  p_aluno_id uuid,
  p_creditos numeric,
  p_data date,
  p_descricao text
) returns public.lancamento
language plpgsql security definer set search_path = '' as $$
declare
  v_prof uuid := auth.uid();
  v_l    public.lancamento;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  if not exists (select 1 from public.aluno where id = p_aluno_id and professor_id = v_prof) then
    raise exception 'Aluno não encontrado.';
  end if;
  if p_creditos is null or p_creditos = 0 then
    raise exception 'Os créditos do ajuste não podem ser zero.';
  end if;
  if p_data is null then
    raise exception 'Informe a data do ajuste.';
  end if;
  if p_descricao is null or btrim(p_descricao) = '' then
    raise exception 'Informe o motivo do ajuste.';
  end if;

  insert into public.lancamento (professor_id, aluno_id, tipo, creditos, data, descricao)
  values (v_prof, p_aluno_id, 'ajuste', p_creditos, p_data, btrim(p_descricao))
  returning * into v_l;
  return v_l;
end;
$$;

create function public.estornar_lancamento(p_lancamento_id uuid, p_descricao text default null)
returns public.lancamento
language plpgsql security definer set search_path = '' as $$
declare
  v_prof uuid := auth.uid();
  v_orig public.lancamento;
  v_l    public.lancamento;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  select * into v_orig from public.lancamento where id = p_lancamento_id and professor_id = v_prof;
  if not found then
    raise exception 'Lançamento não encontrado.';
  end if;
  if v_orig.tipo not in ('pagamento', 'ajuste') then
    raise exception 'Lançamentos de aula se corrigem pela própria aula.';
  end if;
  if exists (select 1 from public.lancamento where estorno_de_id = v_orig.id and professor_id = v_prof) then
    raise exception 'Este lançamento já foi estornado.';
  end if;

  insert into public.lancamento (professor_id, aluno_id, estorno_de_id, tipo, creditos, valor_nominal, data, descricao)
  values (v_prof, v_orig.aluno_id, v_orig.id, 'estorno', -v_orig.creditos, v_orig.valor_nominal, private.hoje(),
          coalesce(nullif(btrim(p_descricao), ''), 'Estorno: ' || coalesce(v_orig.descricao, '')))
  returning * into v_l;
  return v_l;
end;
$$;

revoke execute on function public.registrar_pagamento(uuid, numeric, numeric, date, text, text) from public, anon;
revoke execute on function public.registrar_ajuste(uuid, numeric, date, text) from public, anon;
revoke execute on function public.estornar_lancamento(uuid, text) from public, anon;
grant execute on function public.registrar_pagamento(uuid, numeric, numeric, date, text, text) to authenticated;
grant execute on function public.registrar_ajuste(uuid, numeric, date, text) to authenticated;
grant execute on function public.estornar_lancamento(uuid, text) to authenticated;
