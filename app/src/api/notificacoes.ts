import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSessao } from '../auth/sessao-contexto'
import { hojeSP } from '../lib/datas'
import {
  aniversariosProximos,
  chaveDoAniversarioDispensado,
  saldosParaCobrar,
  type AniversarioProximo,
  type SaldoParaCobrar,
} from '../lib/notificacoes'
import type { ConsultaComErro } from '../ui'
import { useAlunos, type AlunoDaLista } from './alunos'
import { useAulasSemRegistro, type AulaDaAgenda } from './aulas'

const CHAVE_DISPENSADOS = ['notificacoes', 'aniversarios-dispensados'] as const

function lerDispensados(
  professorId: string,
  candidatos: AniversarioProximo<AlunoDaLista>[],
): string[] {
  try {
    return candidatos
      .filter(
        (c) =>
          localStorage.getItem(
            chaveDoAniversarioDispensado(
              professorId,
              c.aluno.id,
              c.data.slice(0, 4),
            ),
          ) !== null,
      )
      .map((c) => c.aluno.id)
  } catch {
    return []
  }
}

export interface Notificacoes {
  semRegistro: AulaDaAgenda[]
  saldos: SaldoParaCobrar<AlunoDaLista>[]
  /** Aniversários de hoje e dos próximos 7 dias, sem os dispensados. */
  aniversarios: AniversarioProximo<AlunoDaLista>[]
  alunos: AlunoDaLista[]
  carregando: boolean
  erro: boolean
  /** Consultas de base, para o "Tentar de novo". */
  consultas: ConsultaComErro[]
  /** Soma dos três grupos. */
  total: number
  dispensarAniversario: (a: AniversarioProximo<AlunoDaLista>) => void
}

/** Os três grupos de pendências do professor (agenda, Notificações e menu). */
export function useNotificacoes(): Notificacoes {
  const { professor } = useSessao()
  const cliente = useQueryClient()
  const alunos = useAlunos()
  const semRegistro = useAulasSemRegistro()
  const hoje = hojeSP()
  const dados = alunos.data ?? []
  const candidatos = aniversariosProximos(dados, hoje)
  const professorId = professor?.id ?? ''
  // Só serve para renderizar de novo quando alguém dispensa um aviso.
  useQuery({
    queryKey: CHAVE_DISPENSADOS,
    queryFn: () => Date.now(),
    staleTime: Infinity,
  })
  const dispensados = lerDispensados(professorId, candidatos)
  const aniversarios = candidatos.filter(
    (c) => !dispensados.includes(c.aluno.id),
  )
  const saldos = saldosParaCobrar(dados)
  const lista = semRegistro.data ?? []

  function dispensarAniversario(a: AniversarioProximo<AlunoDaLista>) {
    try {
      localStorage.setItem(
        chaveDoAniversarioDispensado(
          professorId,
          a.aluno.id,
          a.data.slice(0, 4),
        ),
        '1',
      )
    } catch {
      // sem armazenamento: o aviso só volta a aparecer
    }
    void cliente.invalidateQueries({ queryKey: CHAVE_DISPENSADOS })
  }

  return {
    semRegistro: lista,
    saldos,
    aniversarios,
    alunos: dados,
    carregando: alunos.isPending || semRegistro.isPending,
    erro: alunos.isError || semRegistro.isError,
    consultas: [alunos, semRegistro],
    total: lista.length + saldos.length + aniversarios.length,
    dispensarAniversario,
  }
}
