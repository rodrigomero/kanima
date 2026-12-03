import { instanteSP } from '../../lib/datas'
import {
  acharAgendadaNoDia,
  avisoDeDataAntiga,
  avisoDeRegistroAntigo,
  lerMotivo,
  MOTIVOS_DE_CANCELAMENTO,
  MOTIVOS_DE_FALTA,
  MOTIVOS_DE_REMARCACAO,
  motivoComQuem,
  motivoDaFalta,
} from './motivos'

describe('formatação do motivo', () => {
  it('falta: "Motivo — detalhe"', () => {
    expect(motivoDaFalta('Doença', 'febre alta')).toBe('Doença — febre alta')
    expect(motivoDaFalta('Doença', '  ')).toBe('Doença')
  })

  it('cancelar: "Quem: Motivo — detalhe"', () => {
    expect(
      motivoComQuem('Professor', 'Imprevisto do professor', 'consulta'),
    ).toBe('Professor: Imprevisto do professor — consulta')
    expect(motivoComQuem('Aluno / responsável', 'Feriado', '')).toBe(
      'Aluno / responsável: Feriado',
    )
  })

  it('remarcar usa o mesmo formato de cancelar', () => {
    expect(
      motivoComQuem('Aluno / responsável', 'Compromisso do aluno', 'jogo'),
    ).toBe('Aluno / responsável: Compromisso do aluno — jogo')
  })
})

describe('lerMotivo (preenche "Alterar registro")', () => {
  it('desfaz a falta', () => {
    expect(lerMotivo('Doença — febre', MOTIVOS_DE_FALTA, false)).toEqual({
      quem: 'Aluno / responsável',
      motivo: 'Doença',
      detalhe: 'febre',
    })
    expect(lerMotivo('Não avisou', MOTIVOS_DE_FALTA, false).detalhe).toBe('')
  })

  it('desfaz o cancelamento e a remarcação', () => {
    expect(
      lerMotivo('Professor: Feriado — Natal', MOTIVOS_DE_CANCELAMENTO, true),
    ).toEqual({ quem: 'Professor', motivo: 'Feriado', detalhe: 'Natal' })
    expect(
      lerMotivo('Professor: Doença', MOTIVOS_DE_REMARCACAO, true).motivo,
    ).toBe('Doença')
  })

  it('texto desconhecido vira "Outro" sem perder nada', () => {
    expect(
      lerMotivo(
        'Professor: Horário fixo encerrado',
        MOTIVOS_DE_CANCELAMENTO,
        true,
      ),
    ).toEqual({
      quem: 'Professor',
      motivo: 'Outro',
      detalhe: 'Horário fixo encerrado',
    })
    expect(
      lerMotivo(
        'Professor: horário fixo encerrado',
        MOTIVOS_DE_CANCELAMENTO,
        false,
      ).detalhe,
    ).toBe('Professor: horário fixo encerrado')
    expect(lerMotivo('texto qualquer', MOTIVOS_DE_CANCELAMENTO, true)).toEqual({
      quem: 'Aluno / responsável',
      motivo: 'Outro',
      detalhe: 'texto qualquer',
    })
  })

  it('sem motivo, usa os padrões', () => {
    expect(lerMotivo(null, MOTIVOS_DE_FALTA, false).motivo).toBe('Doença')
  })
})

describe('aviso de mais de 60 dias', () => {
  it('só avisa acima de 60 dias', () => {
    expect(avisoDeRegistroAntigo('2026-10-02', '2026-12-01')).toBeNull() // 60
    expect(avisoDeRegistroAntigo('2026-10-01', '2026-12-01')).toBe(
      'Esta aula é de 61 dias atrás. Confirme se quer mesmo alterar o registro.',
    )
  })
  it('aula de hoje ou futura não avisa', () => {
    expect(avisoDeRegistroAntigo('2026-12-01', '2026-12-01')).toBeNull()
    expect(avisoDeRegistroAntigo('2026-12-20', '2026-12-01')).toBeNull()
  })
  it('nova aula tem o texto próprio', () => {
    expect(avisoDeDataAntiga('2026-09-01', '2026-12-01')).toBe(
      'Esta data é de 91 dias atrás. Confirme se está correta antes de salvar.',
    )
    expect(avisoDeDataAntiga('2026-10-02', '2026-12-01')).toBeNull()
  })
})

describe('acharAgendadaNoDia', () => {
  const ana = {
    aluno_id: 'ana',
    status: 'agendada',
    data_hora: instanteSP('2026-12-01', '15:00').toISOString(),
  }
  it('acha a agendada do mesmo aluno no mesmo dia de São Paulo', () => {
    expect(acharAgendadaNoDia([ana], 'ana', '2026-12-01')).toBe(ana)
  })
  it('aula das 22:00 em São Paulo é do dia dela, não do dia seguinte em UTC', () => {
    const noite = {
      ...ana,
      data_hora: instanteSP('2026-12-01', '22:00').toISOString(),
    }
    expect(acharAgendadaNoDia([noite], 'ana', '2026-12-01')).toBe(noite)
    expect(acharAgendadaNoDia([noite], 'ana', '2026-12-02')).toBeUndefined()
  })
  it('ignora outro aluno, outro dia e outros status', () => {
    expect(acharAgendadaNoDia([ana], 'bruno', '2026-12-01')).toBeUndefined()
    expect(acharAgendadaNoDia([ana], 'ana', '2026-12-02')).toBeUndefined()
    expect(
      acharAgendadaNoDia(
        [{ ...ana, status: 'realizada' }],
        'ana',
        '2026-12-01',
      ),
    ).toBeUndefined()
  })
})
