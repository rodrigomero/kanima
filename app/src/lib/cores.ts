/** Cor fixa de cada aluno (1 a 10): soma dos códigos dos caracteres do id, módulo 10, mais 1. */
export function corDoAluno(id: string): number {
  let soma = 0
  for (let i = 0; i < id.length; i++) soma += id.charCodeAt(i)
  return (soma % 10) + 1
}
