import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adicionarDias, hojeSP } from '../lib/datas'
import { supabase } from '../lib/supabase'

export interface HorarioDaLista {
  id: string
  aluno_id: string
  dia_semana: number
  hora_inicio: string
  duracao_min: number
  creditos: number
  vigente_de: string
  vigente_ate: string | null
  aluno: { id: string; nome: string; ativo: boolean }
}

export interface AulaAgendadaDoHorario {
  horario_id: string
  data_hora: string
}

export const chavesDeHorarios = {
  lista: ['horarios'] as const,
  agendadas: ['horarios', 'agendadas'] as const,
}

/** Horários do professor, com o aluno de cada um. */
export function useHorarios() {
  return useQuery({
    queryKey: chavesDeHorarios.lista,
    queryFn: async (): Promise<HorarioDaLista[]> => {
      const { data, error } = await supabase
        .from('horario')
        .select(
          '*, aluno:aluno!horario_aluno_id_professor_id_fkey(id, nome, ativo)',
        )
        .order('dia_semana')
        .order('hora_inicio')
      if (error) throw error
      return data.map((h) => ({ ...h, creditos: Number(h.creditos) }))
    },
  })
}

/** Aulas `agendada` ligadas a algum horário fixo (futuras e sem registro). */
export function useAulasAgendadasDosHorarios() {
  return useQuery({
    queryKey: chavesDeHorarios.agendadas,
    queryFn: async (): Promise<AulaAgendadaDoHorario[]> => {
      const { data, error } = await supabase
        .from('aula')
        .select('horario_id, data_hora')
        .eq('status', 'agendada')
        .not('horario_id', 'is', null)
        .order('data_hora')
        .limit(5000)
      if (error) throw error
      return data.flatMap((a) =>
        a.horario_id
          ? [{ horario_id: a.horario_id, data_hora: a.data_hora }]
          : [],
      )
    },
  })
}

/** Gera as aulas das próximas 4 semanas (hoje + 28 dias). */
export async function gerarAulasAgendadas(): Promise<number> {
  const { data, error } = await supabase.rpc('gerar_aulas_agendadas', {
    p_ate: adicionarDias(hojeSP(), 28),
  })
  if (error) throw error
  return data
}

/** Depois de mexer em horários: lista, contagens, fichas e (Etapa 10) agenda. */
function useInvalidarHorarios() {
  const cliente = useQueryClient()
  return () =>
    Promise.all(
      [['horarios'], ['alunos'], ['aulas']].map((queryKey) =>
        cliente.invalidateQueries({ queryKey }),
      ),
    )
}

export interface NovoHorario {
  alunoId: string
  dias: number[]
  horaInicio: string
  duracaoMin: number
  creditos: number
  vigenteDe: string
  vigenteAte: string | null
}

export function useCriarHorarios() {
  const invalidar = useInvalidarHorarios()
  return useMutation({
    mutationFn: async (p: NovoHorario) => {
      const { data, error } = await supabase.rpc('criar_horarios', {
        p_aluno_id: p.alunoId,
        p_dias: p.dias,
        p_hora_inicio: p.horaInicio,
        p_duracao_min: p.duracaoMin,
        p_creditos: p.creditos,
        p_vigente_de: p.vigenteDe,
        p_vigente_ate: p.vigenteAte ?? undefined,
      })
      if (error) throw error
      return data
    },
    onSuccess: invalidar,
  })
}

export interface HorarioAlterado {
  horarioId: string
  dia: number
  horaInicio: string
  duracaoMin: number
  creditos: number
}

/** Devolve quantas aulas futuras foram ajustadas. */
export function useAlterarHorario() {
  const invalidar = useInvalidarHorarios()
  return useMutation({
    mutationFn: async (p: HorarioAlterado) => {
      const { data, error } = await supabase.rpc('alterar_horario', {
        p_horario_id: p.horarioId,
        p_dia_semana: p.dia,
        p_hora_inicio: p.horaInicio,
        p_duracao_min: p.duracaoMin,
        p_creditos: p.creditos,
      })
      if (error) throw error
      return data
    },
    onSuccess: invalidar,
  })
}

/** Devolve quantas aulas agendadas foram canceladas. */
export function useEncerrarHorario() {
  const invalidar = useInvalidarHorarios()
  return useMutation({
    mutationFn: async (p: { horarioId: string; ultimaData: string }) => {
      const { data, error } = await supabase.rpc('encerrar_horario', {
        p_horario_id: p.horarioId,
        p_ultima_data: p.ultimaData,
      })
      if (error) throw error
      return data
    },
    onSuccess: invalidar,
  })
}
