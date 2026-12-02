import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Database } from '../types/database'

type LinhaAluno = Database['public']['Tables']['aluno']['Row']
export type DadosDoAluno = Database['public']['Tables']['aluno']['Insert']
export type DadosDoResponsavel =
  Database['public']['Tables']['responsavel']['Insert']
export type Responsavel = Database['public']['Tables']['responsavel']['Row']

export interface HorarioDoAluno {
  dia_semana: number
  hora_inicio: string
  vigente_ate: string | null
}

export interface AlunoDaLista extends LinhaAluno {
  responsavel: Pick<Responsavel, 'id' | 'nome' | 'celular'> | null
  horarios: HorarioDoAluno[]
  /** Saldo vindo da view `saldo_aluno` (nunca calculado no front). */
  saldo: number
}

export const chavesDeAlunos = {
  todos: ['alunos'] as const,
  responsaveis: ['responsaveis'] as const,
}

async function buscarAlunos(): Promise<AlunoDaLista[]> {
  const [alunos, saldos] = await Promise.all([
    supabase
      .from('aluno')
      .select(
        '*, responsavel:responsavel!aluno_responsavel_id_professor_id_fkey(id, nome, celular), horarios:horario(dia_semana, hora_inicio, vigente_ate)',
      )
      .order('nome'),
    supabase.from('saldo_aluno').select('aluno_id, saldo'),
  ])
  if (alunos.error) throw alunos.error
  if (saldos.error) throw saldos.error
  const saldoPorAluno = new Map(
    saldos.data.map((s) => [s.aluno_id, Number(s.saldo ?? 0)]),
  )
  return alunos.data.map((a) => ({
    ...a,
    saldo: saldoPorAluno.get(a.id) ?? 0,
  }))
}

/** Alunos do professor (inclusive inativos) com responsável, horários e saldo. */
export function useAlunos() {
  return useQuery({ queryKey: chavesDeAlunos.todos, queryFn: buscarAlunos })
}

export function useResponsaveis() {
  return useQuery({
    queryKey: chavesDeAlunos.responsaveis,
    queryFn: async (): Promise<Responsavel[]> => {
      const { data, error } = await supabase
        .from('responsavel')
        .select('*')
        .order('nome')
      if (error) throw error
      return data
    },
  })
}

/** Grava (cria ou atualiza) um responsável. Com `id`, atualiza. */
export function useSalvarResponsavel() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...dados
    }: DadosDoResponsavel): Promise<Responsavel> => {
      const consulta = id
        ? supabase.from('responsavel').update(dados).eq('id', id)
        : supabase.from('responsavel').insert(dados)
      const { data, error } = await consulta.select().single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: chavesDeAlunos.responsaveis })
      void cliente.invalidateQueries({ queryKey: chavesDeAlunos.todos })
    },
  })
}

/** Cria (sem `id`) ou atualiza (com `id`) um aluno. */
export function useSalvarAluno() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...dados }: DadosDoAluno): Promise<LinhaAluno> => {
      const consulta = id
        ? supabase.from('aluno').update(dados).eq('id', id)
        : supabase.from('aluno').insert(dados)
      const { data, error } = await consulta.select().single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: chavesDeAlunos.todos })
    },
  })
}

/** Atualização parcial de um aluno (ex.: desativar e reativar, na ficha). */
export function useAtualizarAluno() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      ...mudancas
    }: Partial<DadosDoAluno> & { id: string }): Promise<LinhaAluno> => {
      const { data, error } = await supabase
        .from('aluno')
        .update(mudancas)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: chavesDeAlunos.todos })
    },
  })
}
