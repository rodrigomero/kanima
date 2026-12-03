import {
  chaveDoGuiaDispensado,
  chaveDoPerfilVisitado,
  deveMostrarGuia,
  guiaCompleto,
  passosFeitos,
  PASSOS_DO_GUIA,
  type ProgressoDoGuia,
} from './guia'

const nada: ProgressoDoGuia = {
  temAluno: false,
  temHorario: false,
  temPagamento: false,
  visitouPerfil: false,
}

describe('guia de boas-vindas', () => {
  it('são 4 passos, na ordem do desenho', () => {
    expect(PASSOS_DO_GUIA.map((p) => p.chave)).toEqual([
      'temAluno',
      'temHorario',
      'temPagamento',
      'visitouPerfil',
    ])
  })

  it('conta os passos feitos e só completa com os quatro', () => {
    expect(passosFeitos(nada)).toBe(0)
    expect(passosFeitos({ ...nada, temAluno: true, temHorario: true })).toBe(2)
    expect(guiaCompleto({ ...nada, temAluno: true })).toBe(false)
    expect(
      guiaCompleto({
        temAluno: true,
        temHorario: true,
        temPagamento: true,
        visitouPerfil: true,
      }),
    ).toBe(true)
  })

  it('aparece até ser dispensado (inclusive no "Tudo pronto!")', () => {
    expect(deveMostrarGuia(false)).toBe(true)
    expect(deveMostrarGuia(true)).toBe(false)
  })

  it('chaves do localStorage', () => {
    expect(chaveDoGuiaDispensado('p1')).toBe('kanima:guia-dispensado:p1')
    expect(chaveDoPerfilVisitado('p1')).toBe('kanima:perfil-visitado:p1')
  })
})
