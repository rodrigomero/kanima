import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { limitesDoMes } from '../lib/datas'
import type { Database } from '../types/database'
import type { Responsavel } from './alunos'
import { tiposDoFiltro, type FiltroDoExtrato } from '../telas/ficha/extrato'

type LinhaAluno = Database['public']['Tables']['aluno']['Row']
export type Horario = Database['public']['Tables']['horario']['Row']
export type Aula = Database['public']['Tables']['aula']['Row']
export type LinhaDoExtrato = Database['public']['Views']['extrato_aluno']['Row']

/** Aluno com tudo o que a ficha mostra. Serve também para a janela de edição. */
export interface FichaDoAluno extends LinhaAluno {
  responsavel: Responsavel | null
  horarios: Horario[]
  /** Saldo vindo da view `saldo_aluno` (nunca calculado no front). */
  saldo: number
}

export const TAMANHO_DA_PAGINA = 20

export const chavesDaFicha = {
  alunos: ['alunos'] as const,
  ficha: (id: string) => ['alunos', 'ficha', id] as const,
  proximaAula: (id: string) => ['alunos', 'proxima-aula', id] as const,
  resumoDoMes: (id: string, inicio: string) =>
    ['resumo-mes', id, inicio] as const,
  extrato: (id: string, filtro: FiltroDoExtrato) =>
    ['extrato', id, filtro] as const,
}

/** Aluno da ficha; `null` quando não existe (ou é de outro professor). */
export function useFicha(id: string | undefined) {
  return useQuery({
    queryKey: chavesDaFicha.ficha(id ?? ''),
    enabled: !!id,
    queryFn: async (): Promise<FichaDoAluno | null> => {
      const [aluno, saldo] = await Promise.all([
        supabase
          .from('aluno')
          .select(
            '*, responsavel:responsavel!aluno_responsavel_id_professor_id_fkey(*), horarios:horario(*)',
          )
          .eq('id', id ?? '')
          .maybeSingle(),
        supabase
          .from('saldo_aluno')
          .select('saldo')
          .eq('aluno_id', id ?? '')
          .maybeSingle(),
      ])
      if (aluno.error) throw aluno.error
      if (saldo.error) throw saldo.error
      if (!aluno.data) return null
      return { ...aluno.data, saldo: Number(saldo.data?.saldo ?? 0) }
    },
  })
}

/** Próxima aula agendada no futuro, se houver. */
export function useProximaAula(alunoId: string | undefined) {
  return useQuery({
    queryKey: chavesDaFicha.proximaAula(alunoId ?? ''),
    enabled: !!alunoId,
    queryFn: async (): Promise<Aula | null> => {
      const { data, error } = await supabase
        .from('aula')
        .select('*')
        .eq('aluno_id', alunoId ?? '')
        .eq('status', 'agendada')
        .gte('data_hora', new Date().toISOString())
        .order('data_hora')
        .limit(1)
        .maybeSingle()
      if (error) throw error
      return data
    },
  })
}

export interface ResumoDoMes {
  aulasRealizadas: number
  pagamentos: number
  valorRecebido: number
  diferenca: number
}

/** Resumo do mês de `hoje`: aulas realizadas e pagamentos (relatorio_diferenca). */
export function useResumoDoMes(alunoId: string | undefined, hoje: string) {
  const { inicio, fim } = limitesDoMes(hoje)
  return useQuery({
    queryKey: chavesDaFicha.resumoDoMes(alunoId ?? '', inicio),
    enabled: !!alunoId,
    queryFn: async (): Promise<ResumoDoMes> => {
      // O fuso é único (America/Sao_Paulo, hoje sem horário de verão: -03:00).
      const [aulas, relatorio] = await Promise.all([
        supabase
          .from('aula')
          .select('id', { count: 'exact', head: true })
          .eq('aluno_id', alunoId ?? '')
          .eq('status', 'realizada')
          .gte('data_hora', `${inicio}T00:00:00-03:00`)
          .lte('data_hora', `${fim}T23:59:59.999-03:00`),
        supabase.rpc('relatorio_diferenca', { p_inicio: inicio, p_fim: fim }),
      ])
      if (aulas.error) throw aulas.error
      if (relatorio.error) throw relatorio.error
      const linha = relatorio.data.find((r) => r.aluno_id === alunoId)
      return {
        aulasRealizadas: aulas.count ?? 0,
        pagamentos: linha?.pagamentos ?? 0,
        valorRecebido: Number(linha?.valor_recebido ?? 0),
        diferenca: Number(linha?.diferenca ?? 0),
      }
    },
  })
}

/** Extrato (view `extrato_aluno`), do mais recente ao mais antigo, de 20 em 20. */
export function useExtrato(
  alunoId: string | undefined,
  filtro: FiltroDoExtrato,
) {
  return useInfiniteQuery({
    queryKey: chavesDaFicha.extrato(alunoId ?? '', filtro),
    enabled: !!alunoId,
    initialPageParam: 0,
    queryFn: async ({ pageParam }): Promise<LinhaDoExtrato[]> => {
      let consulta = supabase
        .from('extrato_aluno')
        .select('*')
        .eq('aluno_id', alunoId ?? '')
      const tipos = tiposDoFiltro(filtro)
      if (tipos) consulta = consulta.in('tipo', tipos)
      const { data, error } = await consulta
        .order('data', { ascending: false })
        .order('criado_em', { ascending: false })
        .order('id', { ascending: false })
        // uma a mais, só para saber se existem lançamentos anteriores
        .range(pageParam, pageParam + TAMANHO_DA_PAGINA)
      if (error) throw error
      return data
    },
    getNextPageParam: (ultima, todas) =>
      ultima.length > TAMANHO_DA_PAGINA
        ? todas.length * TAMANHO_DA_PAGINA
        : undefined,
    select: (dados) => ({
      ...dados,
      pages: dados.pages.map((p) => p.slice(0, TAMANHO_DA_PAGINA)),
    }),
  })
}

/** Depois de qualquer operação de dinheiro: saldo, extrato, lista, resumo e notificações. */
function useInvalidarDinheiro() {
  const cliente = useQueryClient()
  return () =>
    Promise.all(
      [
        ['alunos'],
        ['extrato'],
        ['resumo-mes'],
        ['notificacoes'],
        ['pagamentos'],
        ['relatorio-totais'],
        ['relatorio-diferenca'],
        ['relatorio-receita'],
      ].map((queryKey) => cliente.invalidateQueries({ queryKey })),
    )
}

const TIPOS_DE_COMPROVANTE = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
]
export const TAMANHO_MAXIMO_DO_COMPROVANTE = 5 * 1024 * 1024

/** Mensagem de erro se o arquivo não serve de comprovante; senão, `null`. */
export function validarComprovante(arquivo: File): string | null {
  if (!TIPOS_DE_COMPROVANTE.includes(arquivo.type)) {
    return 'O comprovante precisa ser uma imagem (JPEG, PNG, WEBP ou HEIC) ou um PDF.'
  }
  if (arquivo.size > TAMANHO_MAXIMO_DO_COMPROVANTE) {
    return 'O comprovante pode ter no máximo 5 MB.'
  }
  return null
}

/** `<professor_id>/<uuid>.<extensão>`, como manda a regra do bucket. */
export function caminhoDoComprovante(
  professorId: string,
  nomeDoArquivo: string,
): string {
  const ext = nomeDoArquivo.split('.').pop()?.toLowerCase() ?? ''
  const sufixo =
    /^[a-z0-9]{1,5}$/.test(ext) && nomeDoArquivo.includes('.') ? `.${ext}` : ''
  return `${professorId}/${crypto.randomUUID()}${sufixo}`
}

export interface NovoPagamento {
  alunoId: string
  valorPago: number
  creditos: number
  data: string
  descricao: string
  comprovante: File | null
  professorId: string
}

/** Envia o comprovante (se houver) e chama `registrar_pagamento`. */
export function useRegistrarPagamento() {
  const invalidar = useInvalidarDinheiro()
  return useMutation({
    mutationFn: async (p: NovoPagamento) => {
      let caminho: string | null = null
      if (p.comprovante) {
        caminho = caminhoDoComprovante(p.professorId, p.comprovante.name)
        const envio = await supabase.storage
          .from('comprovantes')
          .upload(caminho, p.comprovante, { contentType: p.comprovante.type })
        if (envio.error) throw envio.error
      }
      const { data, error } = await supabase.rpc('registrar_pagamento', {
        p_aluno_id: p.alunoId,
        p_valor_pago: p.valorPago,
        p_creditos: p.creditos,
        p_data: p.data,
        p_descricao: p.descricao || undefined,
        p_comprovante_path: caminho ?? undefined,
      })
      if (error) throw error
      return data
    },
    onSuccess: invalidar,
  })
}

/** Saldo atual do aluno, lido da view `saldo_aluno` (nunca calculado no front). */
async function lerSaldo(alunoId: string): Promise<number> {
  const { data, error } = await supabase
    .from('saldo_aluno')
    .select('saldo')
    .eq('aluno_id', alunoId)
    .maybeSingle()
  if (error) throw error
  return Number(data?.saldo ?? 0)
}

/** Resultado de uma operação de lançamento: créditos gravados e saldo novo. */
export interface ResultadoDoLancamento {
  creditos: number
  saldo: number
}

export function useRegistrarAjuste() {
  const invalidar = useInvalidarDinheiro()
  return useMutation({
    mutationFn: async (p: {
      alunoId: string
      creditos: number
      data: string
      descricao: string
    }) => {
      const { data, error } = await supabase.rpc('registrar_ajuste', {
        p_aluno_id: p.alunoId,
        p_creditos: p.creditos,
        p_data: p.data,
        p_descricao: p.descricao,
      })
      if (error) throw error
      return {
        creditos: Number(data.creditos),
        saldo: await lerSaldo(p.alunoId),
      } satisfies ResultadoDoLancamento
    },
    onSuccess: invalidar,
  })
}

export function useEstornarLancamento() {
  const invalidar = useInvalidarDinheiro()
  return useMutation({
    mutationFn: async (p: { lancamentoId: string; alunoId: string }) => {
      const { data, error } = await supabase.rpc('estornar_lancamento', {
        p_lancamento_id: p.lancamentoId,
      })
      if (error) throw error
      return {
        creditos: Number(data.creditos),
        saldo: await lerSaldo(p.alunoId),
      } satisfies ResultadoDoLancamento
    },
    onSuccess: invalidar,
  })
}

/** URL assinada (60 segundos) de um comprovante do bucket privado. */
export async function urlDoComprovante(caminho: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('comprovantes')
    .createSignedUrl(caminho, 60)
  if (error) throw error
  return data.signedUrl
}
