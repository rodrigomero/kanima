import {
  calcularIdade,
  diasEntre,
  formatarData,
  proximoAniversario,
} from './datas'
import { formatarCreditos } from './numeros'

export const DIAS_DE_ANTECEDENCIA = 7

export interface AlunoParaAviso {
  id: string
  nome: string
  ativo: boolean
  saldo: number
  limite_alerta: number
  data_nascimento: string | null
  temas_interesses: string | null
}

export type TomDoSaldoParaCobrar = 'danger' | 'pending'

export interface SaldoParaCobrar<T> {
  aluno: T
  tom: TomDoSaldoParaCobrar
}

/**
 * Alunos ativos com saldo abaixo do limite de alerta: os negativos primeiro
 * (do mais devedor ao menos), depois os baixos (do menor ao maior).
 */
export function saldosParaCobrar<T extends AlunoParaAviso>(
  alunos: T[],
): SaldoParaCobrar<T>[] {
  return alunos
    .filter((a) => a.ativo && a.saldo < a.limite_alerta)
    .map((aluno) => ({
      aluno,
      tom: (aluno.saldo < 0 ? 'danger' : 'pending') as TomDoSaldoParaCobrar,
    }))
    .sort(
      (a, b) =>
        Number(b.tom === 'danger') - Number(a.tom === 'danger') ||
        a.aluno.saldo - b.aluno.saldo ||
        a.aluno.nome.localeCompare(b.aluno.nome, 'pt-BR'),
    )
}

export function rotuloDoSaldo(tom: TomDoSaldoParaCobrar): string {
  return tom === 'danger' ? 'Saldo negativo' : 'Saldo baixo'
}

export function textoDoSaldo(
  tom: TomDoSaldoParaCobrar,
  saldo: number,
  limite: number,
): string {
  const base = `Saldo de ${formatarCreditos(saldo)} crédito(s)`
  return tom === 'danger'
    ? `${base} · está devendo aulas`
    : `${base} · abaixo do limite de alerta (${formatarCreditos(limite)})`
}

export interface AniversarioProximo<T> {
  aluno: T
  /** Data do aniversário ("AAAA-MM-DD"). */
  data: string
  /** Dias até o aniversário (0 = hoje). */
  dias: number
  /** Idade que a pessoa completa. */
  idade: number
}

/** Alunos ativos que fazem aniversário hoje ou nos próximos 7 dias. */
export function aniversariosProximos<T extends AlunoParaAviso>(
  alunos: T[],
  hoje: string,
): AniversarioProximo<T>[] {
  const lista: AniversarioProximo<T>[] = []
  for (const aluno of alunos) {
    if (!aluno.ativo || !aluno.data_nascimento) continue
    const data = proximoAniversario(aluno.data_nascimento, hoje)
    const dias = diasEntre(hoje, data)
    if (dias > DIAS_DE_ANTECEDENCIA) continue
    lista.push({
      aluno,
      data,
      dias,
      idade: calcularIdade(aluno.data_nascimento, data),
    })
  }
  return lista.sort(
    (a, b) =>
      a.dias - b.dias || a.aluno.nome.localeCompare(b.aluno.nome, 'pt-BR'),
  )
}

/** "Ana faz 9 anos hoje" / "Pedro faz 7 anos em 4 dias (05/12/2026)". */
export function textoDoAniversario(a: AniversarioProximo<{ nome: string }>) {
  const anos = a.idade === 1 ? '1 ano' : `${a.idade} anos`
  if (a.dias === 0) return `${a.aluno.nome} faz ${anos} hoje`
  const quando = a.dias === 1 ? 'amanhã' : `em ${a.dias} dias`
  return `${a.aluno.nome} faz ${anos} ${quando} (${formatarData(a.data)})`
}

/** Chave do `localStorage` do aviso de aniversário dispensado. */
export function chaveDoAniversarioDispensado(
  professorId: string,
  alunoId: string,
  ano: string,
): string {
  return `kanima:aniversario-dispensado:${professorId}:${alunoId}:${ano}`
}

/** Link do WhatsApp Web para parabenizar; sem celular, null. */
export function linkDeParabens(
  celular: string | null | undefined,
  nome: string,
): string | null {
  const digitos = (celular ?? '').replace(/\D/g, '')
  if (!digitos) return null
  return `https://wa.me/55${digitos}?text=${encodeURIComponent(`Feliz aniversário, ${nome}!`)}`
}

/** "Hoje" / "Amanhã" / "Em 4 dias": selo da linha de aniversário. */
export function rotuloDoAniversario(dias: number): string {
  if (dias === 0) return 'Hoje'
  if (dias === 1) return 'Amanhã'
  return `Em ${dias} dias`
}
