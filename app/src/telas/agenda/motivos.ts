import { dataDoInstante, diasEntre } from '../../lib/datas'

export const MOTIVOS_DE_FALTA = [
  'Doença',
  'Viagem / compromisso da família',
  'Esqueceu da aula',
  'Avisou com antecedência',
  'Não avisou',
  'Outro',
]

export const MOTIVOS_DE_CANCELAMENTO = [
  'Doença',
  'Viagem / compromisso',
  'Feriado',
  'Imprevisto do professor',
  'Outro',
]

export const MOTIVOS_DE_REMARCACAO = [
  'Compromisso do aluno',
  'Compromisso do professor',
  'Feriado',
  'Doença',
  'Outro',
]

export const QUEM_PEDIU = ['Aluno / responsável', 'Professor']

/** Falta: "Motivo — detalhe" (sem o detalhe, só "Motivo"). */
export function motivoDaFalta(motivo: string, detalhe: string): string {
  const d = detalhe.trim()
  return d ? `${motivo} — ${d}` : motivo
}

/** Cancelar e remarcar: "Quem: Motivo — detalhe". */
export function motivoComQuem(
  quem: string,
  motivo: string,
  detalhe: string,
): string {
  return `${quem}: ${motivoDaFalta(motivo, detalhe)}`
}

export interface MotivoLido {
  quem: string
  motivo: string
  detalhe: string
}

/**
 * Desfaz `motivoDaFalta`/`motivoComQuem` para preencher a janela de "Alterar
 * registro". O que não casa com as listas vira "Outro" com o texto inteiro no
 * detalhe, para nada se perder.
 */
export function lerMotivo(
  texto: string | null,
  lista: string[],
  comQuem: boolean,
): MotivoLido {
  const vazio: MotivoLido = {
    quem: QUEM_PEDIU[0] ?? '',
    motivo: lista[0] ?? '',
    detalhe: '',
  }
  if (!texto) return vazio
  let resto = texto
  let quem = vazio.quem
  if (comQuem) {
    const achado = QUEM_PEDIU.find((q) => resto.startsWith(`${q}: `))
    if (!achado) return { ...vazio, motivo: 'Outro', detalhe: texto }
    quem = achado
    resto = resto.slice(achado.length + 2)
  }
  const motivo = lista.find((m) => resto === m || resto.startsWith(`${m} — `))
  if (!motivo) return { quem, motivo: 'Outro', detalhe: resto }
  return {
    quem,
    motivo,
    detalhe: resto === motivo ? '' : resto.slice(motivo.length + 3),
  }
}

export const DIAS_PARA_AVISO = 60

/** Dias entre a data da aula e hoje (positivo = no passado). */
export function diasAtras(dataDaAula: string, hoje: string): number {
  return diasEntre(dataDaAula, hoje)
}

/** Aviso de "Alterar registro" para aula com mais de 60 dias; senão, null. */
export function avisoDeRegistroAntigo(dataDaAula: string, hoje: string) {
  const dias = diasAtras(dataDaAula, hoje)
  return dias > DIAS_PARA_AVISO
    ? `Esta aula é de ${dias} dias atrás. Confirme se quer mesmo alterar o registro.`
    : null
}

/** Aviso da "Nova aula" para data com mais de 60 dias; senão, null. */
export function avisoDeDataAntiga(dataDaAula: string, hoje: string) {
  const dias = diasAtras(dataDaAula, hoje)
  return dias > DIAS_PARA_AVISO
    ? `Esta data é de ${dias} dias atrás. Confirme se está correta antes de salvar.`
    : null
}

/** Aula `agendada` do aluno no mesmo dia (para não duplicar na "Nova aula"). */
export function acharAgendadaNoDia<
  T extends { aluno_id: string; status: string; data_hora: string },
>(aulas: T[], alunoId: string, data: string): T | undefined {
  return aulas.find(
    (a) =>
      a.aluno_id === alunoId &&
      a.status === 'agendada' &&
      dataDoInstante(a.data_hora) === data,
  )
}
