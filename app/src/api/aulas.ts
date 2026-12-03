import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adicionarDias, instanteSP } from '../lib/datas'
import { supabase } from '../lib/supabase'
import type { Database } from '../types/database'

type LinhaAula = Database['public']['Tables']['aula']['Row']
export type StatusDaAula = Database['public']['Enums']['status_aula']

export interface AulaDaAgenda extends LinhaAula {
  /** Aula nova, quando esta foi remarcada. */
  remarcada_para: { data_hora: string } | null
}

export const chavesDeAulas = {
  todas: ['aulas'] as const,
  semana: (segunda: string) => ['aulas', 'semana', segunda] as const,
  dia: (alunoId: string, data: string) =>
    ['aulas', 'dia', alunoId, data] as const,
  semRegistro: ['notificacoes', 'sem-registro'] as const,
  proximas: ['aulas', 'proximas'] as const,
}

export interface ProximaAula {
  data_hora: string
  duracao_min: number | null
}

/**
 * Próxima aula `agendada` de cada aluno, a partir de agora (para a lista de
 * Alunos). Uma consulta só, com as aulas futuras em ordem; fica a primeira de
 * cada aluno.
 */
export function useProximasAulas() {
  return useQuery({
    queryKey: chavesDeAulas.proximas,
    queryFn: async (): Promise<Map<string, ProximaAula>> => {
      const { data, error } = await supabase
        .from('aula')
        .select('aluno_id, data_hora, duracao_min')
        .eq('status', 'agendada')
        .gte('data_hora', new Date().toISOString())
        .order('data_hora')
        .limit(1000)
      if (error) throw error
      const proximas = new Map<string, ProximaAula>()
      for (const a of data) {
        if (!proximas.has(a.aluno_id)) {
          proximas.set(a.aluno_id, {
            data_hora: a.data_hora,
            duracao_min: a.duracao_min,
          })
        }
      }
      return proximas
    },
  })
}

/**
 * Junta a data da aula nova às aulas remarcadas. (O PostgREST não acha a
 * ligação da aula com ela mesma por `select`, por isso a busca é à parte.)
 */
async function normalizar(linhas: LinhaAula[]): Promise<AulaDaAgenda[]> {
  const ids = [
    ...new Set(
      linhas.flatMap((a) => (a.remarcada_para_id ? [a.remarcada_para_id] : [])),
    ),
  ]
  const datas = new Map<string, string>()
  if (ids.length > 0) {
    const { data, error } = await supabase
      .from('aula')
      .select('id, data_hora')
      .in('id', ids)
    if (error) throw error
    for (const n of data) datas.set(n.id, n.data_hora)
  }
  return linhas.map((a) => {
    const nova = a.remarcada_para_id
      ? datas.get(a.remarcada_para_id)
      : undefined
    return {
      ...a,
      creditos: Number(a.creditos),
      remarcada_para: nova ? { data_hora: nova } : null,
    }
  })
}

/** Aulas da semana que começa em `segunda` (segunda 00:00 até a próxima segunda), no relógio de São Paulo. */
export function useAulasDaSemana(segunda: string) {
  return useQuery({
    queryKey: chavesDeAulas.semana(segunda),
    queryFn: async (): Promise<AulaDaAgenda[]> => {
      const { data, error } = await supabase
        .from('aula')
        .select('*')
        .gte('data_hora', instanteSP(segunda).toISOString())
        .lt('data_hora', instanteSP(adicionarDias(segunda, 7)).toISOString())
        .order('data_hora')
      if (error) throw error
      return await normalizar(data)
    },
  })
}

/** Aulas `agendada` de um aluno num dia (para avisar de duplicidade). */
export function useAulasAgendadasDoAlunoNoDia(
  alunoId: string,
  data: string,
  ativo: boolean,
) {
  return useQuery({
    queryKey: chavesDeAulas.dia(alunoId, data),
    enabled: ativo && !!alunoId && /^\d{4}-\d{2}-\d{2}$/.test(data),
    queryFn: async (): Promise<AulaDaAgenda[]> => {
      const { data: linhas, error } = await supabase
        .from('aula')
        .select('*')
        .eq('aluno_id', alunoId)
        .eq('status', 'agendada')
        .gte('data_hora', instanteSP(data).toISOString())
        .lt('data_hora', instanteSP(adicionarDias(data, 1)).toISOString())
        .order('data_hora')
      if (error) throw error
      return await normalizar(linhas)
    },
  })
}

/** Aulas `agendada` que já passaram (sem registro), as mais antigas primeiro. */
export function useAulasSemRegistro() {
  return useQuery({
    queryKey: chavesDeAulas.semRegistro,
    queryFn: async (): Promise<AulaDaAgenda[]> => {
      const { data, error } = await supabase
        .from('aula')
        .select('*')
        .eq('status', 'agendada')
        .lt('data_hora', new Date().toISOString())
        .order('data_hora')
        .limit(500)
      if (error) throw error
      return await normalizar(data)
    },
  })
}

/** Depois de mexer em aula: agenda, saldos, extratos, contagens e notificações. */
function useInvalidarAulas() {
  const cliente = useQueryClient()
  return () =>
    Promise.all(
      [
        ['aulas'],
        ['alunos'],
        ['horarios'],
        ['extrato'],
        ['resumo-mes'],
        ['notificacoes'],
      ].map((queryKey) => cliente.invalidateQueries({ queryKey })),
    )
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

export interface RegistroDaAula {
  aulaId: string
  alunoId: string
  status: 'realizada' | 'falta_aluno' | 'cancelada'
  conteudo?: string
  creditos?: number
  motivo?: string
  cobrarFalta?: boolean
}

export interface ResultadoDoRegistro {
  aula: LinhaAula
  /** Saldo do aluno depois da operação, vindo do banco. */
  saldo: number
}

/** `registrar_aula`: realizada, falta, cancelada ou correção de um registro. */
export function useRegistrarAula() {
  const invalidar = useInvalidarAulas()
  return useMutation({
    mutationFn: async (p: RegistroDaAula): Promise<ResultadoDoRegistro> => {
      const { data, error } = await supabase.rpc('registrar_aula', {
        p_aula_id: p.aulaId,
        p_status: p.status,
        p_conteudo: p.conteudo,
        p_creditos: p.creditos,
        p_motivo: p.motivo,
        p_cobrar_falta: p.cobrarFalta,
      })
      if (error) throw error
      return { aula: data, saldo: await lerSaldo(p.alunoId) }
    },
    onSuccess: invalidar,
  })
}

/** `remarcar_aula`: devolve a aula nova. */
export function useRemarcarAula() {
  const invalidar = useInvalidarAulas()
  return useMutation({
    mutationFn: async (p: {
      aulaId: string
      novaDataHora: Date
      motivo: string
    }): Promise<LinhaAula> => {
      const { data, error } = await supabase.rpc('remarcar_aula', {
        p_aula_id: p.aulaId,
        p_nova_data_hora: p.novaDataHora.toISOString(),
        p_motivo: p.motivo,
      })
      if (error) throw error
      return data
    },
    onSuccess: invalidar,
  })
}

export interface NovaAula {
  alunoId: string
  dataHora: Date
  duracaoMin: number
  creditos: number
  status: 'agendada' | 'realizada' | 'falta_aluno'
  conteudo?: string
  motivo?: string
  cobrarFalta?: boolean
}

/** `criar_aula`: aula avulsa, agendada ou já acontecida. */
export function useCriarAula() {
  const invalidar = useInvalidarAulas()
  return useMutation({
    mutationFn: async (p: NovaAula): Promise<ResultadoDoRegistro> => {
      const { data, error } = await supabase.rpc('criar_aula', {
        p_aluno_id: p.alunoId,
        p_data_hora: p.dataHora.toISOString(),
        p_duracao_min: p.duracaoMin,
        p_creditos: p.creditos,
        p_status: p.status,
        p_conteudo: p.conteudo,
        p_motivo: p.motivo,
        p_cobrar_falta: p.cobrarFalta,
      })
      if (error) throw error
      return { aula: data, saldo: await lerSaldo(p.alunoId) }
    },
    onSuccess: invalidar,
  })
}
