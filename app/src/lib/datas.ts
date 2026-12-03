// Tudo no fuso America/Sao_Paulo. Datas "de calendário" (sem hora) são textos
// "AAAA-MM-DD", como o banco devolve; instantes são Date ou texto ISO com fuso.
import { TZDate } from '@date-fns/tz'

export const FUSO = 'America/Sao_Paulo'

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MS_DIA = 86_400_000

const partesSP = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function partes(instante: Date) {
  const mapa: Record<string, string> = {}
  for (const p of partesSP.formatToParts(instante)) mapa[p.type] = p.value
  return {
    ano: mapa.year ?? '',
    mes: mapa.month ?? '',
    dia: mapa.day ?? '',
    hora: mapa.hour ?? '',
    minuto: mapa.minute ?? '',
  }
}

/** Data de hoje em São Paulo, "AAAA-MM-DD". */
export function hojeSP(agora: Date = new Date()): string {
  const p = partes(agora)
  return `${p.ano}-${p.mes}-${p.dia}`
}

function paraUTC(data: string): Date {
  const [a = 0, m = 1, d = 1] = data.slice(0, 10).split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d))
}

function deUTC(d: Date): string {
  return d.toISOString().slice(0, 10)
}

/** Soma (ou subtrai) dias de uma data de calendário. */
export function adicionarDias(data: string, dias: number): string {
  return deUTC(new Date(paraUTC(data).getTime() + dias * MS_DIA))
}

/** Segunda-feira da semana da data. */
export function inicioDaSemana(data: string): string {
  const diaSemana = paraUTC(data).getUTCDay() // 0 = domingo
  return adicionarDias(data, -((diaSemana + 6) % 7))
}

/** Número de dias de `a` até `b` (positivo quando `b` é depois de `a`). */
export function diasEntre(a: string, b: string): number {
  return Math.round((paraUTC(b).getTime() - paraUTC(a).getTime()) / MS_DIA)
}

/** Data de calendário de um instante, no fuso de São Paulo. */
function dataDe(entrada: string | Date): string {
  if (entrada instanceof Date) return hojeSP(entrada)
  // texto só com data não tem fuso para converter
  if (/^\d{4}-\d{2}-\d{2}$/.test(entrada)) return entrada
  return hojeSP(new Date(entrada))
}

/** "Ter, 01/12". */
export function formatarDiaCurto(entrada: string | Date): string {
  const data = dataDe(entrada)
  const [, m = '', d = ''] = data.split('-')
  return `${DIAS[paraUTC(data).getUTCDay()]}, ${d}/${m}`
}

/** "01/12/2026". */
export function formatarData(entrada: string | Date): string {
  const [a = '', m = '', d = ''] = dataDe(entrada).split('-')
  return `${d}/${m}/${a}`
}

/** "14:30", no fuso de São Paulo. */
export function formatarHora(instante: string | Date): string {
  const p = partes(instante instanceof Date ? instante : new Date(instante))
  return `${p.hora}:${p.minuto}`
}

/** "01/12/2026 às 14:30", no fuso de São Paulo. */
export function formatarDataHora(instante: string | Date): string {
  return `${formatarData(instante)} às ${formatarHora(instante)}`
}

function bissexto(ano: number): boolean {
  return (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0
}

function aniversarioNoAno(mes: number, dia: number, ano: number): string {
  const diaReal = mes === 2 && dia === 29 && !bissexto(ano) ? 28 : dia
  return `${ano}-${String(mes).padStart(2, '0')}-${String(diaReal).padStart(2, '0')}`
}

/**
 * Próxima data de aniversário a partir de `hoje` (hoje conta). Quem nasceu em
 * 29/02 comemora em 28/02 nos anos não bissextos.
 */
export function proximoAniversario(
  dataNascimento: string,
  hoje: string,
): string {
  const [, m = 1, d = 1] = dataNascimento.split('-').map(Number)
  const ano = Number(hoje.slice(0, 4))
  const esteAno = aniversarioNoAno(m, d, ano)
  return esteAno >= hoje ? esteAno : aniversarioNoAno(m, d, ano + 1)
}

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

/** "Dezembro", do mês da data de calendário. */
export function nomeDoMes(data: string): string {
  return MESES[Number(data.slice(5, 7)) - 1] ?? ''
}

/** Primeiro e último dia do mês da data de calendário. */
export function limitesDoMes(data: string): { inicio: string; fim: string } {
  const [a = 0, m = 1] = data.split('-').map(Number)
  const inicio = `${a}-${String(m).padStart(2, '0')}-01`
  const proximo =
    m === 12 ? `${a + 1}-01-01` : `${a}-${String(m + 1).padStart(2, '0')}-01`
  return { inicio, fim: adicionarDias(proximo, -1) }
}

/** Idade em anos completos na data `hoje`. */
export function calcularIdade(dataNascimento: string, hoje: string): number {
  const [an = 0, mn = 0, dn = 0] = dataNascimento.split('-').map(Number)
  const [ah = 0, mh = 0, dh = 0] = hoje.split('-').map(Number)
  return ah - an - (mh < mn || (mh === mn && dh < dn) ? 1 : 0)
}

/**
 * Instante de "AAAA-MM-DD" + "HH:MM" no relógio de São Paulo, não importa o
 * fuso do computador.
 */
export function instanteSP(data: string, hora = '00:00'): Date {
  const [a = 0, m = 1, d = 1] = data.slice(0, 10).split('-').map(Number)
  const [h = 0, mi = 0] = hora.split(':').map(Number)
  return new Date(new TZDate(a, m - 1, d, h, mi, 0, FUSO).getTime())
}

/** Minutos desde a meia-noite (em São Paulo) de um instante. */
export function minutosDoDia(instante: string | Date): number {
  const [h = 0, m = 0] = formatarHora(instante).split(':').map(Number)
  return h * 60 + m
}

/** Data de calendário (São Paulo) de um instante, "AAAA-MM-DD". */
export function dataDoInstante(instante: string | Date): string {
  return dataDe(instante)
}

const DIAS_LONGOS = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
]

/** "Terça, 01/12". */
export function formatarDiaLongo(entrada: string | Date): string {
  const data = dataDe(entrada)
  const [, m = '', d = ''] = data.split('-')
  return `${DIAS_LONGOS[paraUTC(data).getUTCDay()]}, ${d}/${m}`
}

/** "01/12", só dia e mês. */
export function formatarDiaMes(entrada: string | Date): string {
  const [, m = '', d = ''] = dataDe(entrada).split('-')
  return `${d}/${m}`
}

/** Dia da semana de uma data de calendário (0 = domingo). */
export function diaDaSemana(data: string): number {
  return paraUTC(data).getUTCDay()
}

/** Data válida no formato AAAA-MM-DD? */
export function ehData(texto: string | null | undefined): texto is string {
  if (!texto || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false
  return deUTC(paraUTC(texto)) === texto
}

/** "Hoje", "Amanhã" ou "Ter, 08/12" para um dia ("AAAA-MM-DD"). */
export function diaRelativo(data: string, hoje: string): string {
  if (data === hoje) return 'Hoje'
  if (data === adicionarDias(hoje, 1)) return 'Amanhã'
  return formatarDiaCurto(data)
}
