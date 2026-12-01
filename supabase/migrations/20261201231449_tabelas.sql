-- Etapa 2: tipos, tabelas e índices (plano, seção 4.1)

create type public.status_aula as enum ('agendada', 'realizada', 'cancelada', 'falta_aluno', 'remarcada');
create type public.tipo_lancamento as enum ('pagamento', 'aula', 'ajuste', 'estorno');

create table public.professor (
  id         uuid primary key references auth.users (id),
  nome       text not null check (btrim(nome) <> ''),
  usuario    text not null unique check (usuario ~ '^[a-z0-9]{3,30}$'),
  email      text not null unique,
  celular    text,
  endereco   text,
  criado_em  timestamptz not null default now()
);

create table public.responsavel (
  id              uuid primary key default gen_random_uuid(),
  professor_id    uuid not null default auth.uid() references public.professor (id),
  nome            text not null check (btrim(nome) <> ''),
  celular         text,
  email           text,
  observacoes     text,
  forma_pagamento text,
  dia_vencimento  smallint check (dia_vencimento between 1 and 31),
  criado_em       timestamptz not null default now(),
  unique (id, professor_id)
);

create table public.aluno (
  id               uuid primary key default gen_random_uuid(),
  professor_id     uuid not null default auth.uid() references public.professor (id),
  responsavel_id   uuid,
  nome             text not null check (btrim(nome) <> ''),
  escola           text,
  serie            text,
  endereco         text,
  contato          text,
  valor_aula       numeric(10,2) not null check (valor_aula >= 0),
  data_vinculo     date default current_date,
  cobrar_falta     boolean not null default false,
  ativo            boolean not null default true,
  limite_alerta    numeric(6,2) not null default 1,
  observacoes      text,
  data_nascimento  date,
  temas_interesses text,
  objetivo         text,
  restricoes       text,
  unique (id, professor_id),
  foreign key (responsavel_id, professor_id) references public.responsavel (id, professor_id)
);

create table public.horario (
  id            uuid primary key default gen_random_uuid(),
  professor_id  uuid not null default auth.uid() references public.professor (id),
  aluno_id      uuid not null,
  dia_semana    smallint not null check (dia_semana between 0 and 6),
  hora_inicio   time not null,
  duracao_min   smallint not null check (duracao_min > 0),
  creditos      numeric(6,2) not null default 1 check (creditos > 0),
  vigente_de    date not null default current_date,
  vigente_ate   date check (vigente_ate is null or vigente_ate >= vigente_de),
  criado_em     timestamptz not null default now(),
  unique (id, professor_id),
  foreign key (aluno_id, professor_id) references public.aluno (id, professor_id)
);

create table public.aula (
  id                 uuid primary key default gen_random_uuid(),
  professor_id       uuid not null default auth.uid() references public.professor (id),
  aluno_id           uuid not null,
  data_hora          timestamptz not null,
  duracao_min        integer check (duracao_min is null or duracao_min > 0),
  disciplina         text,
  conteudo           text,
  status             public.status_aula not null default 'agendada',
  creditos           numeric(6,2) not null default 1 check (creditos > 0),
  cobrar_falta       boolean,
  remarcada_para_id  uuid,
  motivo             text,
  horario_id         uuid,
  ocorrencia_em      timestamptz,
  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz,
  unique (id, professor_id),
  constraint aula_horario_ocorrencia_unica unique (horario_id, ocorrencia_em),
  check ((horario_id is null) = (ocorrencia_em is null)),
  foreign key (aluno_id, professor_id) references public.aluno (id, professor_id),
  foreign key (horario_id, professor_id) references public.horario (id, professor_id),
  foreign key (remarcada_para_id, professor_id) references public.aula (id, professor_id)
);

create table public.lancamento (
  id              uuid primary key default gen_random_uuid(),
  professor_id    uuid not null default auth.uid() references public.professor (id),
  aluno_id        uuid not null,
  aula_id         uuid,
  estorno_de_id   uuid,
  tipo            public.tipo_lancamento not null,
  creditos        numeric(6,2) not null check (creditos <> 0),
  valor_pago      numeric(10,2) check (valor_pago is null or valor_pago >= 0),
  valor_nominal   numeric(10,2),
  data            date not null,
  descricao       text,
  comprovante_url text,
  criado_em       timestamptz not null default now(),
  unique (id, professor_id),
  check ((tipo = 'pagamento') = (valor_pago is not null)),
  check (tipo <> 'pagamento' or creditos > 0),
  check ((tipo = 'estorno') = (estorno_de_id is not null)),
  foreign key (aluno_id, professor_id) references public.aluno (id, professor_id),
  foreign key (aula_id, professor_id) references public.aula (id, professor_id),
  foreign key (estorno_de_id, professor_id) references public.lancamento (id, professor_id)
);

-- um lançamento só pode ser estornado uma vez
create unique index lancamento_estorno_unico on public.lancamento (estorno_de_id) where estorno_de_id is not null;

create index aula_professor_data_hora_idx on public.aula (professor_id, data_hora);
create index aula_aluno_data_hora_idx on public.aula (aluno_id, data_hora);
create index aula_status_data_hora_idx on public.aula (status, data_hora);
create index lancamento_aluno_data_idx on public.lancamento (aluno_id, data);
create index lancamento_aula_idx on public.lancamento (aula_id);
create index horario_aluno_idx on public.horario (aluno_id);
create index aluno_responsavel_idx on public.aluno (responsavel_id);
