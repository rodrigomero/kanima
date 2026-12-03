import { useQuery } from '@tanstack/react-query'
import { useSessao } from '../auth/sessao-contexto'
import { useFlagLocal, gravarFlagLocal } from '../lib/flagLocal'
import {
  chaveDoGuiaDispensado,
  chaveDoPerfilVisitado,
  deveMostrarGuia,
  type ProgressoDoGuia,
} from '../lib/guia'
import { supabase } from '../lib/supabase'
import { useAlunos, type AlunoDaLista } from './alunos'
import { useHorarios } from './horarios'

export function marcarPerfilVisitado(professorId: string): void {
  gravarFlagLocal(chaveDoPerfilVisitado(professorId))
}

export interface Guia {
  /** Falso enquanto os dados carregam, para o guia não piscar. */
  visivel: boolean
  progresso: ProgressoDoGuia
  primeiroAluno: AlunoDaLista | null
  dispensar: () => void
}

/** Estado do guia de boas-vindas da Agenda. */
export function useGuia(): Guia {
  const { professor } = useSessao()
  const professorId = professor?.id ?? ''
  const alunos = useAlunos()
  const horarios = useHorarios()
  const pagamento = useQuery({
    queryKey: ['notificacoes', 'tem-pagamento'],
    queryFn: async (): Promise<boolean> => {
      const { data, error } = await supabase
        .from('lancamento')
        .select('id')
        .eq('tipo', 'pagamento')
        .limit(1)
      if (error) throw error
      return data.length > 0
    },
  })
  const dispensado = useFlagLocal(chaveDoGuiaDispensado(professorId))
  const visitouPerfil = useFlagLocal(chaveDoPerfilVisitado(professorId))
  const pronto =
    !!professor &&
    !alunos.isPending &&
    !horarios.isPending &&
    !pagamento.isPending
  const lista = alunos.data ?? []
  return {
    visivel: pronto && deveMostrarGuia(dispensado),
    progresso: {
      temAluno: lista.length > 0,
      temHorario: (horarios.data ?? []).length > 0,
      temPagamento: pagamento.data === true,
      visitouPerfil,
    },
    primeiroAluno: lista[0] ?? null,
    dispensar: () => gravarFlagLocal(chaveDoGuiaDispensado(professorId)),
  }
}
