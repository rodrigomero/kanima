// Dados de demonstração do Kanima.
// Local (padrão): conta davi / demo1234. Uso: veja "Dados de demonstração" no README da raiz.
// Nuvem (conta de teste): SEED_NUVEM=1 com SEED_USUARIO, SEED_EMAIL e SEED_SENHA obrigatórios,
// para nunca criar na nuvem uma conta com a senha conhecida da demonstração.
import { createClient } from '@supabase/supabase-js'
import { TZDate } from '@date-fns/tz'
import { addDays, format, subDays, subYears } from 'date-fns'
import type { Database } from '../src/types/database.ts'

const TZ = 'America/Sao_Paulo'
const URL_API = process.env.SUPABASE_URL ?? 'http://127.0.0.1:54321'
const CHAVE_PUBLICA = process.env.SUPABASE_ANON_KEY
const CHAVE_SERVICO = process.env.SUPABASE_SERVICE_ROLE_KEY

function falhar(msg: string): never {
  console.error(`✖ ${msg}`)
  process.exit(1)
}

const host = new URL(URL_API).hostname
const local = host === 'localhost' || host === '127.0.0.1'
const nuvem = process.env.SEED_NUVEM === '1'
if (!local && !nuvem) {
  falhar(
    `O seed só roda no Supabase local (localhost ou 127.0.0.1). URL recebida: ${URL_API}. Para criar uma conta de teste na nuvem, use SEED_NUVEM=1 (veja o README).`,
  )
}
const USUARIO = process.env.SEED_USUARIO ?? (nuvem ? '' : 'davi')
const EMAIL = process.env.SEED_EMAIL ?? (nuvem ? '' : 'davi@exemplo.com')
const SENHA = process.env.SEED_SENHA ?? (nuvem ? '' : 'demo1234')
const NOME = process.env.SEED_NOME ?? 'Davi'
if (!USUARIO || !EMAIL || !SENHA) {
  falhar('Na nuvem, defina SEED_USUARIO, SEED_EMAIL e SEED_SENHA.')
}
if (!/^[A-Za-z0-9]+$/.test(USUARIO)) {
  falhar('SEED_USUARIO deve ter só letras e números.')
}
if (SENHA.length < 8) falhar('SEED_SENHA deve ter pelo menos 8 caracteres.')
if (nuvem && SENHA === 'demo1234') {
  falhar('Na nuvem, não use a senha da demonstração local.')
}
if (!CHAVE_PUBLICA || !CHAVE_SERVICO) {
  falhar(
    'Defina SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY (veja o README: supabase status -o env).',
  )
}

const opcoes = { auth: { persistSession: false, autoRefreshToken: false } }
const admin = createClient<Database>(URL_API, CHAVE_SERVICO, opcoes)
const db = createClient<Database>(URL_API, CHAVE_PUBLICA, opcoes)

// ---------- datas relativas a hoje (fuso de São Paulo) ----------
const agora = new TZDate(new Date(), TZ)
const hoje = new TZDate(
  agora.getFullYear(),
  agora.getMonth(),
  agora.getDate(),
  TZ,
)
const dia = (d: Date) => format(d, 'yyyy-MM-dd')
const diasAtras = (n: number) => subDays(hoje, n)

/** n-ésimo dia mais recente (1 = o mais recente) ANTES de hoje com o dia da semana dado (0 = domingo). */
function diaPassado(diaSemana: number, n: number): Date {
  let d = subDays(hoje, 1)
  let achados = 0
  for (;;) {
    if (d.getDay() === diaSemana && ++achados === n) return d
    d = subDays(d, 1)
  }
}

function instante(d: Date, hora: number, minuto = 0): string {
  return new TZDate(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
    hora,
    minuto,
    0,
    TZ,
  ).toISOString()
}

async function ok<T>(
  p: PromiseLike<{ data: T; error: { message: string } | null }>,
  o: string,
): Promise<T> {
  const { data, error } = await p
  if (error) falhar(`${o}: ${error.message}`)
  return data
}

// ---------- usuário ----------
const criado = await admin.auth.admin.createUser({
  email: EMAIL,
  password: SENHA,
  email_confirm: true,
  user_metadata: { nome: NOME, usuario: USUARIO },
})
if (criado.error) {
  falhar(
    `Não foi possível criar o usuário ${USUARIO} (${criado.error.message}). Se ele já existe, rode "supabase db reset" antes (local) ou escolha outro usuário (nuvem).`,
  )
}
await ok(
  db.auth
    .signInWithPassword({ email: EMAIL, password: SENHA })
    .then((r) => ({ data: r.data, error: r.error })),
  `Entrar como ${USUARIO}`,
)

// ---------- responsáveis ----------
async function responsavel(
  r: Database['public']['Tables']['responsavel']['Insert'],
) {
  const { data, error } = await db
    .from('responsavel')
    .insert(r)
    .select()
    .single()
  if (error) falhar(`Responsável ${r.nome}: ${error.message}`)
  return data.id
}
const marina = await responsavel({
  nome: 'Marina Souza',
  celular: '(11) 91234-5678',
  forma_pagamento: 'Pix',
  dia_vencimento: 5,
})
const carlos = await responsavel({
  nome: 'Carlos Lima',
  celular: '(11) 98888-1122',
  forma_pagamento: 'Transferência',
  dia_vencimento: 10,
})
const paulo = await responsavel({
  nome: 'Paulo Dias',
  celular: '(11) 96666-5566',
  forma_pagamento: 'Dinheiro',
  dia_vencimento: 15,
})
const julia = await responsavel({
  nome: 'Júlia Ramos',
  celular: '(11) 97777-3344',
  forma_pagamento: 'Pix',
})

// ---------- alunos ----------
async function aluno(a: Database['public']['Tables']['aluno']['Insert']) {
  const { data, error } = await db
    .from('aluno')
    .insert({ data_vinculo: dia(diasAtras(35)), ...a })
    .select()
    .single()
  if (error) falhar(`Aluno ${a.nome}: ${error.message}`)
  return data.id
}
const ana = await aluno({
  nome: 'Ana',
  responsavel_id: marina,
  valor_aula: 100,
  cobrar_falta: false,
  escola: 'Escola Aquarela',
  serie: '4º ano',
  data_nascimento: dia(subYears(hoje, 9)),
  temas_interesses: 'Dinossauros, espaço',
})
const bruno = await aluno({
  nome: 'Bruno',
  responsavel_id: carlos,
  valor_aula: 100,
  cobrar_falta: true,
  serie: '3º ano',
})
const clara = await aluno({
  nome: 'Clara',
  responsavel_id: marina,
  valor_aula: 100,
  cobrar_falta: true,
  serie: '2º ano',
})
const lia = await aluno({
  nome: 'Lia',
  responsavel_id: paulo,
  valor_aula: 90,
  cobrar_falta: false,
  serie: '5º ano',
})
const pedro = await aluno({
  nome: 'Pedro',
  responsavel_id: julia,
  valor_aula: 60,
  cobrar_falta: true,
  serie: '1º ano',
  data_nascimento: dia(subYears(addDays(hoje, 4), 7)),
})

// ---------- horários fixos (começam hoje) ----------
async function horarios(
  aluno_id: string,
  dias: number[],
  hora: string,
  duracao: number,
  creditos: number,
) {
  await ok(
    db.rpc('criar_horarios', {
      p_aluno_id: aluno_id,
      p_dias: dias,
      p_hora_inicio: hora,
      p_duracao_min: duracao,
      p_creditos: creditos,
      p_vigente_de: dia(hoje),
    }),
    `Horários de ${aluno_id}`,
  )
}
await horarios(ana, [2, 4], '15:00', 60, 1)
await horarios(bruno, [2], '16:00', 60, 1)
await horarios(clara, [4], '17:00', 60, 1)
await horarios(lia, [1, 5], '14:00', 60, 1)
await horarios(pedro, [3], '16:00', 30, 0.5)

// ---------- histórico ----------
async function pagamento(
  aluno_id: string,
  valor: number,
  creditos: number,
  data: Date,
) {
  await ok(
    db.rpc('registrar_pagamento', {
      p_aluno_id: aluno_id,
      p_valor_pago: valor,
      p_creditos: creditos,
      p_data: dia(data),
    }),
    'Pagamento',
  )
}
async function aulaFeita(
  aluno_id: string,
  d: Date,
  hora: number,
  duracao: number,
  creditos: number,
  conteudo: string,
) {
  await ok(
    db.rpc('criar_aula', {
      p_aluno_id: aluno_id,
      p_data_hora: instante(d, hora),
      p_duracao_min: duracao,
      p_creditos: creditos,
      p_status: 'realizada',
      p_conteudo: conteudo,
    }),
    'Aula realizada',
  )
}

await pagamento(ana, 580, 6, diasAtras(29))
await aulaFeita(
  ana,
  diaPassado(2, 3),
  15,
  60,
  1,
  'Dinossauros: T-Rex, herbívoros e carnívoros. Vocabulário: dinosaur, tooth, fossil, big, small. Jogo de memória com cartas de dinossauros.',
)
await aulaFeita(
  ana,
  diaPassado(4, 2),
  15,
  60,
  1,
  'Sistema solar: os planetas e suas cores. Vocabulário: planet, star, moon, sun, orbit. Caça ao tesouro dos planetas.',
)
await aulaFeita(
  ana,
  diaPassado(2, 1),
  15,
  60,
  1,
  'Egito Antigo: pirâmides e faraós. Vocabulário: pyramid, pharaoh, desert, gold, river. Bingo de palavras.',
)

await pagamento(bruno, 300, 3, diasAtras(28))
await aulaFeita(
  bruno,
  diaPassado(2, 3),
  16,
  60,
  1,
  'Vida marinha: animais do oceano. Vocabulário: shark, whale, octopus, deep, blue. Jogo de mímica.',
)
await aulaFeita(
  bruno,
  diaPassado(2, 2),
  16,
  60,
  1,
  'Vulcões e terremotos: como a Terra se move. Vocabulário: volcano, lava, ash, earthquake, hot.',
)
await aulaFeita(
  bruno,
  diaPassado(2, 1),
  16,
  30,
  0.5,
  'Revisão rápida do vocabulário de vida marinha com jogo da forca.',
)

await pagamento(clara, 500, 5, diasAtras(21))
await aulaFeita(
  clara,
  diaPassado(4, 1),
  17,
  60,
  1,
  'Insetos e polinização: abelhas e flores. Vocabulário: bee, flower, butterfly, wing, honey.',
)

await pagamento(lia, 180, 2, diasAtras(25))
await aulaFeita(
  lia,
  diaPassado(1, 3),
  14,
  60,
  1,
  'Frações em inglês: metade e um quarto. Vocabulário: half, quarter, whole, part, equal.',
)
await aulaFeita(
  lia,
  diaPassado(5, 2),
  14,
  60,
  1,
  'Continentes e países. Vocabulário: continent, country, map, north, south.',
)
await aulaFeita(
  lia,
  diaPassado(1, 2),
  14,
  60,
  1,
  'Contação de histórias: "The Three Little Pigs". Vocabulário: pig, house, wolf, straw, brick.',
)
// aula de ontem às 14:00, agendada e sem registro
await ok(
  db.rpc('criar_aula', {
    p_aluno_id: lia,
    p_data_hora: instante(diasAtras(1), 14),
    p_duracao_min: 60,
    p_creditos: 1,
    p_status: 'agendada',
  }),
  'Aula sem registro da Lia',
)

await pagamento(pedro, 180, 3, diasAtras(20))
await aulaFeita(
  pedro,
  diaPassado(3, 2),
  16,
  30,
  0.5,
  'Ritmo e instrumentos: drum, guitar, piano. Vocabulário: loud, quiet, fast, slow.',
)
await aulaFeita(
  pedro,
  diaPassado(3, 1),
  16,
  30,
  0.5,
  'História do Brasil: os primeiros exploradores. Vocabulário: ship, island, sea, map, king.',
)

// ---------- conferência dos saldos ----------
const esperados: Record<string, [string, number]> = {
  [ana]: ['Ana', 3],
  [bruno]: ['Bruno', 0.5],
  [clara]: ['Clara', 4],
  [lia]: ['Lia', -1],
  [pedro]: ['Pedro', 2],
}
const saldos = await ok(
  db.from('saldo_aluno').select('aluno_id, saldo'),
  'Ler saldos',
)
let divergiu = false
console.log('\nSaldos (view saldo_aluno):')
for (const [id, [nome, esperado]] of Object.entries(esperados)) {
  const lido = Number((saldos ?? []).find((s) => s.aluno_id === id)?.saldo)
  const bateu = lido === esperado
  if (!bateu) divergiu = true
  console.log(`  ${bateu ? '✔' : '✖'} ${nome}: ${lido} (esperado ${esperado})`)
}
if (divergiu) falhar('Algum saldo não bateu com a tabela do plano.')
console.log(
  nuvem
    ? `\nSeed concluído. Entre com o usuário ${USUARIO} e a senha que você escolheu.`
    : '\nSeed concluído. Entre com davi / demo1234.',
)
