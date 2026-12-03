/** Regras do guia de boas-vindas da Agenda (sem acesso a rede ou navegador). */

export interface ProgressoDoGuia {
  temAluno: boolean
  temHorario: boolean
  temPagamento: boolean
  visitouPerfil: boolean
}

export type ChaveDoPasso = keyof ProgressoDoGuia

export const PASSOS_DO_GUIA: {
  chave: ChaveDoPasso
  titulo: string
  descricao: string
  botao: string
}[] = [
  {
    chave: 'temAluno',
    titulo: 'Cadastre seu primeiro aluno',
    descricao: 'Com o responsável pagador e o valor da aula.',
    botao: 'Cadastrar aluno',
  },
  {
    chave: 'temHorario',
    titulo: 'Defina o horário fixo do aluno',
    descricao:
      'A agenda se preenche sozinha com as aulas das próximas 4 semanas.',
    botao: 'Criar horário',
  },
  {
    chave: 'temPagamento',
    titulo: 'Registre o primeiro pagamento',
    descricao: 'Informe quantos créditos o valor pago vale.',
    botao: 'Registrar pagamento',
  },
  {
    chave: 'visitouPerfil',
    titulo: 'Confira seus dados no perfil',
    descricao: 'Nome, e-mail, celular e senha.',
    botao: 'Abrir perfil',
  },
]

export function passosFeitos(p: ProgressoDoGuia): number {
  return PASSOS_DO_GUIA.filter((x) => p[x.chave]).length
}

export function guiaCompleto(p: ProgressoDoGuia): boolean {
  return passosFeitos(p) === PASSOS_DO_GUIA.length
}

/**
 * O guia aparece enquanto o professor não o dispensou. Com os 4 passos feitos
 * ele continua visível como "Tudo pronto!" até o professor fechar.
 */
export function deveMostrarGuia(dispensado: boolean): boolean {
  return !dispensado
}

export function chaveDoGuiaDispensado(professorId: string): string {
  return `kanima:guia-dispensado:${professorId}`
}

export function chaveDoPerfilVisitado(professorId: string): string {
  return `kanima:perfil-visitado:${professorId}`
}
