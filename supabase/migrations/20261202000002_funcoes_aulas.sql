-- Etapa 3: aulas e acerto de lançamentos (plano, seções 5.2 e 5.3; regras 3, 5, 7, 8 e 17)

-- Garante que os lançamentos de uma aula batam com o status dela, sem apagar nada.
create function private.acertar_lancamentos_aula(p_aula_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_aula   public.aula;
  v_aluno  public.aluno;
  v_devido numeric(10,2);
  v_atual  numeric(10,2);
  v_data   text;
  o        record;
begin
  select * into v_aula from public.aula where id = p_aula_id;
  if not found then
    raise exception 'Aula não encontrada.';
  end if;
  select * into v_aluno from public.aluno where id = v_aula.aluno_id and professor_id = v_aula.professor_id;

  v_devido := case
    when v_aula.status = 'realizada' then -v_aula.creditos
    when v_aula.status = 'falta_aluno' and coalesce(v_aula.cobrar_falta, v_aluno.cobrar_falta) then -v_aula.creditos
    else 0
  end;

  select coalesce(sum(creditos), 0) into v_atual
    from public.lancamento where aula_id = p_aula_id and professor_id = v_aula.professor_id;

  if v_atual = v_devido then
    return;
  end if;

  for o in
    select l.* from public.lancamento l
     where l.aula_id = p_aula_id and l.professor_id = v_aula.professor_id and l.tipo = 'aula'
       and not exists (select 1 from public.lancamento e where e.estorno_de_id = l.id)
  loop
    insert into public.lancamento (professor_id, aluno_id, aula_id, estorno_de_id, tipo, creditos, valor_nominal, data, descricao)
    values (v_aula.professor_id, o.aluno_id, p_aula_id, o.id, 'estorno', -o.creditos, o.valor_nominal,
            private.hoje(), 'Estorno: ' || coalesce(o.descricao, ''));
  end loop;

  if v_devido <> 0 then
    v_data := to_char((v_aula.data_hora at time zone 'America/Sao_Paulo')::date, 'DD/MM');
    insert into public.lancamento (professor_id, aluno_id, aula_id, tipo, creditos, valor_nominal, data, descricao)
    values (v_aula.professor_id, v_aula.aluno_id, p_aula_id, 'aula', v_devido, v_aluno.valor_aula,
            (v_aula.data_hora at time zone 'America/Sao_Paulo')::date,
            case when v_aula.status = 'realizada' then 'Aula de ' else 'Falta cobrada de ' end || v_data);
  end if;
end;
$$;
revoke all on function private.acertar_lancamentos_aula(uuid) from public, anon, authenticated;

create function public.criar_aula(
  p_aluno_id uuid,
  p_data_hora timestamptz,
  p_duracao_min integer,
  p_creditos numeric,
  p_status public.status_aula default 'agendada',
  p_conteudo text default null,
  p_motivo text default null,
  p_cobrar_falta boolean default null
) returns public.aula
language plpgsql security definer set search_path = '' as $$
declare
  v_prof  uuid := auth.uid();
  v_aluno public.aluno;
  v_aula  public.aula;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  select * into v_aluno from public.aluno where id = p_aluno_id and professor_id = v_prof;
  if not found then
    raise exception 'Aluno não encontrado.';
  end if;
  if not v_aluno.ativo then
    raise exception 'Este aluno está inativo.';
  end if;
  if p_data_hora is null then
    raise exception 'Informe a data e a hora da aula.';
  end if;
  if p_duracao_min is not null and p_duracao_min <= 0 then
    raise exception 'A duração precisa ser maior que zero.';
  end if;
  if p_creditos is null or p_creditos <= 0 then
    raise exception 'Os créditos precisam ser maiores que zero.';
  end if;
  if p_status is null or p_status not in ('agendada', 'realizada', 'falta_aluno') then
    raise exception 'Status inválido para uma aula nova.';
  end if;
  if p_status in ('realizada', 'falta_aluno')
     and (p_data_hora at time zone 'America/Sao_Paulo')::date > private.hoje() then
    raise exception 'Uma aula de um dia futuro não pode ser registrada.';
  end if;

  insert into public.aula (professor_id, aluno_id, data_hora, duracao_min, creditos, status, conteudo, motivo, cobrar_falta)
  values (v_prof, p_aluno_id, p_data_hora, p_duracao_min, p_creditos, p_status, p_conteudo, p_motivo,
          case when p_status = 'falta_aluno' then p_cobrar_falta else null end)
  returning * into v_aula;

  perform private.acertar_lancamentos_aula(v_aula.id);
  return v_aula;
end;
$$;

create function public.registrar_aula(
  p_aula_id uuid,
  p_status public.status_aula,
  p_conteudo text default null,
  p_creditos numeric default null,
  p_motivo text default null,
  p_cobrar_falta boolean default null
) returns public.aula
language plpgsql security definer set search_path = '' as $$
declare
  v_prof uuid := auth.uid();
  v_aula public.aula;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  select * into v_aula from public.aula where id = p_aula_id and professor_id = v_prof;
  if not found then
    raise exception 'Aula não encontrada.';
  end if;
  if v_aula.status = 'remarcada' then
    raise exception 'Esta aula foi remarcada. Altere a nova aula.';
  end if;
  if p_status is null or p_status not in ('realizada', 'falta_aluno', 'cancelada') then
    raise exception 'Status inválido.';
  end if;
  if p_status in ('realizada', 'falta_aluno')
     and (v_aula.data_hora at time zone 'America/Sao_Paulo')::date > private.hoje() then
    raise exception 'Uma aula de um dia futuro não pode ser registrada.';
  end if;
  if p_creditos is not null and p_creditos <= 0 then
    raise exception 'Os créditos precisam ser maiores que zero.';
  end if;

  update public.aula
     set status = p_status,
         conteudo = coalesce(p_conteudo, conteudo),
         creditos = coalesce(p_creditos, creditos),
         motivo = coalesce(p_motivo, motivo),
         cobrar_falta = case when p_status = 'falta_aluno' then p_cobrar_falta else cobrar_falta end,
         atualizado_em = now()
   where id = v_aula.id and professor_id = v_prof
   returning * into v_aula;

  perform private.acertar_lancamentos_aula(v_aula.id);
  return v_aula;
end;
$$;

create function public.remarcar_aula(
  p_aula_id uuid,
  p_nova_data_hora timestamptz,
  p_motivo text default null
) returns public.aula
language plpgsql security definer set search_path = '' as $$
declare
  v_prof uuid := auth.uid();
  v_aula public.aula;
  v_nova public.aula;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  select * into v_aula from public.aula where id = p_aula_id and professor_id = v_prof;
  if not found then
    raise exception 'Aula não encontrada.';
  end if;
  if v_aula.status <> 'agendada' then
    raise exception 'Só é possível remarcar uma aula agendada.';
  end if;
  if p_nova_data_hora is null then
    raise exception 'Informe a nova data e hora.';
  end if;

  insert into public.aula (professor_id, aluno_id, data_hora, duracao_min, creditos, disciplina, status)
  values (v_prof, v_aula.aluno_id, p_nova_data_hora, v_aula.duracao_min, v_aula.creditos, v_aula.disciplina, 'agendada')
  returning * into v_nova;

  update public.aula
     set status = 'remarcada', remarcada_para_id = v_nova.id, motivo = p_motivo, atualizado_em = now()
   where id = v_aula.id and professor_id = v_prof;

  return v_nova;
end;
$$;

revoke execute on function public.criar_aula(uuid, timestamptz, integer, numeric, public.status_aula, text, text, boolean) from public, anon;
revoke execute on function public.registrar_aula(uuid, public.status_aula, text, numeric, text, boolean) from public, anon;
revoke execute on function public.remarcar_aula(uuid, timestamptz, text) from public, anon;
grant execute on function public.criar_aula(uuid, timestamptz, integer, numeric, public.status_aula, text, text, boolean) to authenticated;
grant execute on function public.registrar_aula(uuid, public.status_aula, text, numeric, text, boolean) to authenticated;
grant execute on function public.remarcar_aula(uuid, timestamptz, text) to authenticated;
