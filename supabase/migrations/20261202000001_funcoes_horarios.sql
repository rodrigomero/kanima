-- Etapa 3: horários fixos e geração de aulas (plano, seção 5.3; regras 12 a 15)

create function public.gerar_aulas_agendadas(p_ate date) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_prof  uuid := auth.uid();
  v_hoje  date := private.hoje();
  v_ate   date;
  v_total integer := 0;
  v_n     integer;
  h       record;
  d       date;
  v_ocor  timestamptz;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  if p_ate is null or p_ate < v_hoje then
    raise exception 'A data limite não pode ser anterior a hoje.';
  end if;
  v_ate := least(p_ate, v_hoje + 56);

  for h in
    select ho.*
      from public.horario ho
      join public.aluno a on a.id = ho.aluno_id and a.professor_id = ho.professor_id
     where ho.professor_id = v_prof
       and a.ativo
       and (ho.vigente_ate is null or ho.vigente_ate >= v_hoje)
  loop
    for d in
      select g::date
        from generate_series(greatest(h.vigente_de, v_hoje),
                             least(v_ate, coalesce(h.vigente_ate, v_ate)),
                             interval '1 day') g
    loop
      continue when extract(dow from d)::int <> h.dia_semana;
      v_ocor := (d + h.hora_inicio) at time zone 'America/Sao_Paulo';
      continue when v_ocor < h.criado_em;

      insert into public.aula (professor_id, aluno_id, data_hora, duracao_min, creditos, horario_id, ocorrencia_em)
      values (v_prof, h.aluno_id, v_ocor, h.duracao_min, h.creditos, h.id, v_ocor)
      on conflict on constraint aula_horario_ocorrencia_unica do nothing;
      get diagnostics v_n = row_count;
      v_total := v_total + v_n;
    end loop;
  end loop;

  return v_total;
end;
$$;

create function public.criar_horarios(
  p_aluno_id uuid,
  p_dias smallint[],
  p_hora_inicio time,
  p_duracao_min smallint,
  p_creditos numeric,
  p_vigente_de date,
  p_vigente_ate date default null
) returns setof public.horario
language plpgsql security definer set search_path = '' as $$
declare
  v_prof  uuid := auth.uid();
  v_aluno public.aluno;
  v_dia   smallint;
  v_h     public.horario;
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
  if p_dias is null or coalesce(array_length(p_dias, 1), 0) = 0 then
    raise exception 'Escolha pelo menos um dia da semana.';
  end if;
  if exists (select 1 from unnest(p_dias) x where x is null or x not between 0 and 6)
     or (select count(distinct x) from unnest(p_dias) x) <> array_length(p_dias, 1) then
    raise exception 'Dias da semana inválidos.';
  end if;
  if p_hora_inicio is null then
    raise exception 'Informe o horário de início.';
  end if;
  if p_duracao_min is null or p_duracao_min <= 0 then
    raise exception 'A duração precisa ser maior que zero.';
  end if;
  if p_creditos is null or p_creditos <= 0 then
    raise exception 'Os créditos precisam ser maiores que zero.';
  end if;
  if p_vigente_de is null then
    raise exception 'Informe a data de início.';
  end if;
  if p_vigente_ate is not null and p_vigente_ate < p_vigente_de then
    raise exception 'A data final não pode ser antes do início.';
  end if;

  foreach v_dia in array p_dias loop
    insert into public.horario (professor_id, aluno_id, dia_semana, hora_inicio, duracao_min, creditos, vigente_de, vigente_ate)
    values (v_prof, p_aluno_id, v_dia, p_hora_inicio, p_duracao_min, p_creditos, p_vigente_de, p_vigente_ate)
    returning * into v_h;
    return next v_h;
  end loop;

  perform public.gerar_aulas_agendadas(private.hoje() + 28);
  return;
end;
$$;

create function public.alterar_horario(
  p_horario_id uuid,
  p_dia_semana smallint,
  p_hora_inicio time,
  p_duracao_min smallint,
  p_creditos numeric
) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_prof   uuid := auth.uid();
  v_hoje   date := private.hoje();
  v_h      public.horario;
  v_total  integer := 0;
  a        record;
  v_data   date;
  v_novo   timestamptz;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  select * into v_h from public.horario where id = p_horario_id and professor_id = v_prof;
  if not found then
    raise exception 'Horário não encontrado.';
  end if;
  if v_h.vigente_ate is not null and v_h.vigente_ate < v_hoje then
    raise exception 'Este horário já foi encerrado.';
  end if;
  if p_dia_semana is null or p_dia_semana not between 0 and 6 then
    raise exception 'Dia da semana inválido.';
  end if;
  if p_hora_inicio is null then
    raise exception 'Informe o horário de início.';
  end if;
  if p_duracao_min is null or p_duracao_min <= 0 then
    raise exception 'A duração precisa ser maior que zero.';
  end if;
  if p_creditos is null or p_creditos <= 0 then
    raise exception 'Os créditos precisam ser maiores que zero.';
  end if;

  update public.horario
     set dia_semana = p_dia_semana, hora_inicio = p_hora_inicio,
         duracao_min = p_duracao_min, creditos = p_creditos
   where id = v_h.id and professor_id = v_prof;

  for a in
    select * from public.aula
     where horario_id = v_h.id and professor_id = v_prof
       and status = 'agendada' and data_hora >= now()
     order by data_hora
  loop
    v_data := (a.ocorrencia_em at time zone 'America/Sao_Paulo')::date + (p_dia_semana - v_h.dia_semana);
    v_novo := (v_data + p_hora_inicio) at time zone 'America/Sao_Paulo';
    continue when v_novo < now();
    update public.aula
       set data_hora = v_novo, ocorrencia_em = v_novo, duracao_min = p_duracao_min,
           creditos = p_creditos, atualizado_em = now()
     where id = a.id and professor_id = v_prof;
    v_total := v_total + 1;
  end loop;

  perform public.gerar_aulas_agendadas(v_hoje + 28);
  return v_total;
end;
$$;

create function public.encerrar_horario(p_horario_id uuid, p_ultima_data date) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_prof uuid := auth.uid();
  v_h    public.horario;
  v_n    integer;
begin
  if v_prof is null then
    raise exception 'Sessão expirada. Entre de novo.';
  end if;
  select * into v_h from public.horario where id = p_horario_id and professor_id = v_prof;
  if not found then
    raise exception 'Horário não encontrado.';
  end if;
  if p_ultima_data is null or p_ultima_data < v_h.vigente_de then
    raise exception 'A última aula não pode ser antes do início do horário.';
  end if;

  update public.horario set vigente_ate = p_ultima_data
   where id = v_h.id and professor_id = v_prof;

  update public.aula
     set status = 'cancelada', motivo = 'Professor: horário fixo encerrado', atualizado_em = now()
   where horario_id = v_h.id and professor_id = v_prof
     and status = 'agendada'
     and (data_hora at time zone 'America/Sao_Paulo')::date > p_ultima_data;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

revoke execute on function public.gerar_aulas_agendadas(date) from public, anon;
revoke execute on function public.criar_horarios(uuid, smallint[], time, smallint, numeric, date, date) from public, anon;
revoke execute on function public.alterar_horario(uuid, smallint, time, smallint, numeric) from public, anon;
revoke execute on function public.encerrar_horario(uuid, date) from public, anon;
grant execute on function public.gerar_aulas_agendadas(date) to authenticated;
grant execute on function public.criar_horarios(uuid, smallint[], time, smallint, numeric, date, date) to authenticated;
grant execute on function public.alterar_horario(uuid, smallint, time, smallint, numeric) to authenticated;
grant execute on function public.encerrar_horario(uuid, date) to authenticated;
