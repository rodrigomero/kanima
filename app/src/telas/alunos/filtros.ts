import type { AlunoDaLista } from '../../api/alunos'
import { hojeSP } from '../../lib/datas'

export interface FiltrosDeAlunos {
  busca: string
  soComSaldoParaCobrar: boolean
  mostrarInativos: boolean
}

/** Minúsculas e sem acento, para a busca ignorar "Júlia" x "julia". */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/**
 * Aplica os filtros da lista e ordena por nome. "Saldo para cobrar" compara o
 * saldo (que vem do banco) com o limite do próprio aluno.
 */
export function filtrarAlunos(
  alunos: AlunoDaLista[],
  filtros: FiltrosDeAlunos,
): AlunoDaLista[] {
  const busca = normalizar(filtros.busca.trim())
  return alunos
    .filter((a) => filtros.mostrarInativos || a.ativo)
    .filter((a) => !filtros.soComSaldoParaCobrar || a.saldo < a.limite_alerta)
    .filter(
      (a) =>
        !busca ||
        normalizar(`${a.nome} ${a.responsavel?.nome ?? ''}`).includes(busca),
    )
    .sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'))
}

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

/** "Ter 15:00 · Qui 15:00": só horários vigentes hoje, por dia da semana e hora. */
export function textoDosHorarios(
  horarios: AlunoDaLista['horarios'],
  hoje: string = hojeSP(),
): string {
  const vigentes = horarios
    .filter((h) => h.vigente_ate === null || h.vigente_ate >= hoje)
    .sort(
      (a, b) =>
        a.dia_semana - b.dia_semana ||
        a.hora_inicio.localeCompare(b.hora_inicio),
    )
  if (!vigentes.length) return '—'
  return vigentes
    .map((h) => `${DIAS[h.dia_semana]} ${h.hora_inicio.slice(0, 5)}`)
    .join(' · ')
}
