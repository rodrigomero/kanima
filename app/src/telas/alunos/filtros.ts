import type { AlunoDaLista } from '../../api/alunos'
import { hojeSP } from '../../lib/datas'
import { aniversariosProximos } from '../../lib/notificacoes'

/** Botões de filtro da lista. */
export type FiltroDeAlunos = 'ativos' | 'saldo' | 'aniversario' | 'inativos'

/** Ordens da lista. "atencao": saldo abaixo do limite primeiro. */
export type OrdemDeAlunos = 'atencao' | 'nome' | 'proxima' | 'saldo'

export interface OpcoesDaLista {
  busca: string
  filtro: FiltroDeAlunos
  ordem: OrdemDeAlunos
  /** "AAAA-MM-DD" de hoje (São Paulo), para os aniversários. */
  hoje: string
  /** Início da próxima aula de cada aluno (ISO), para ordenar por ela. */
  proximas?: Map<string, { data_hora: string }>
}

/** Minúsculas e sem acento, para a busca ignorar "Júlia" x "julia". */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/** Aluno ativo com saldo abaixo do próprio limite de alerta. */
export function precisaDeAtencao(a: AlunoDaLista): boolean {
  return a.ativo && a.saldo < a.limite_alerta
}

/** Ids dos alunos ativos com aniversário hoje ou nos próximos 7 dias. */
function comAniversarioPerto(alunos: AlunoDaLista[], hoje: string) {
  return new Set(aniversariosProximos(alunos, hoje).map((n) => n.aluno.id))
}

/** Quantos alunos cada botão de filtro mostraria. */
export function contarPorFiltro(
  alunos: AlunoDaLista[],
  hoje: string,
): Record<FiltroDeAlunos, number> {
  return {
    ativos: alunos.filter((a) => a.ativo).length,
    saldo: alunos.filter(precisaDeAtencao).length,
    aniversario: comAniversarioPerto(alunos, hoje).size,
    inativos: alunos.filter((a) => !a.ativo).length,
  }
}

const porNome = (x: AlunoDaLista, y: AlunoDaLista) =>
  x.nome.localeCompare(y.nome, 'pt-BR')

/** Aplica a busca, o filtro escolhido e a ordem. */
export function filtrarAlunos(
  alunos: AlunoDaLista[],
  opcoes: OpcoesDaLista,
): AlunoDaLista[] {
  const busca = normalizar(opcoes.busca.trim())
  const aniversarios =
    opcoes.filtro === 'aniversario'
      ? comAniversarioPerto(alunos, opcoes.hoje)
      : null
  const lista = alunos
    .filter((a) => {
      switch (opcoes.filtro) {
        case 'ativos':
          return a.ativo
        case 'saldo':
          return precisaDeAtencao(a)
        case 'aniversario':
          return aniversarios?.has(a.id) ?? false
        case 'inativos':
          return !a.ativo
      }
    })
    .filter(
      (a) =>
        !busca ||
        normalizar(
          `${a.nome} ${a.responsavel?.nome ?? ''} ${a.escola ?? ''}`,
        ).includes(busca),
    )

  const proxima = (a: AlunoDaLista) =>
    opcoes.proximas?.get(a.id)?.data_hora ?? '\uffff'
  switch (opcoes.ordem) {
    case 'nome':
      return lista.sort(porNome)
    case 'saldo':
      return lista.sort((x, y) => x.saldo - y.saldo || porNome(x, y))
    case 'proxima':
      return lista.sort(
        (x, y) => proxima(x).localeCompare(proxima(y)) || porNome(x, y),
      )
    case 'atencao':
      return lista.sort(
        (x, y) =>
          Number(precisaDeAtencao(y)) - Number(precisaDeAtencao(x)) ||
          (precisaDeAtencao(x) ? x.saldo - y.saldo : 0) ||
          porNome(x, y),
      )
  }
}

/** Horários fixos vigentes, juntando dias com a mesma hora: "Ter e Qui 15:00". */
export function horariosResumidos(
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
  const porHora = new Map<string, string[]>()
  for (const h of vigentes) {
    const hora = h.hora_inicio.slice(0, 5)
    porHora.set(hora, [...(porHora.get(hora) ?? []), DIAS[h.dia_semana] ?? ''])
  }
  return [...porHora]
    .map(([hora, dias]) => {
      const ultimo = dias.pop()
      const juntos = dias.length ? `${dias.join(', ')} e ${ultimo}` : ultimo
      return `${juntos} ${hora}`
    })
    .join(' · ')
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
