import type { AulaDaAgenda } from '../../api/aulas'
import { corDoAluno } from '../../lib/cores'
import {
  formatarDiaCurto,
  formatarDiaLongo,
  formatarHora,
} from '../../lib/datas'
import estilos from './Agenda.module.css'
import { SeloDaAula } from './selo'
import {
  distribuirNaGrade,
  faixaDaGrade,
  rotuloDaHora,
  type DiaDaSemana,
} from './semana'

/** Altura de uma hora na grade, em px. */
const ALTURA_DA_HORA = 64

/**
 * "Só a semana": grade de horários com os dias em colunas e as horas em
 * linhas. Cada aula ocupa a altura da sua duração; clicar abre o dia.
 */
export function GradeDaSemana({
  semana,
  hoje,
  dia,
  agora,
  nomes,
  onAbrirDia,
}: {
  semana: DiaDaSemana<AulaDaAgenda>[]
  hoje: string
  dia: string
  agora: Date
  nomes: Map<string, string>
  onAbrirDia: (data: string) => void
}) {
  const { de, ate } = faixaDaGrade(semana.flatMap((d) => d.aulas))
  const horas = Array.from({ length: ate - de }, (_, i) => de + i)
  const altura = horas.length * ALTURA_DA_HORA
  return (
    <section
      aria-label="Grade da semana"
      className={estilos.grade}
      style={
        {
          '--colunas': semana.length,
          '--altura-da-hora': `${ALTURA_DA_HORA}px`,
        } as React.CSSProperties
      }
    >
      <div className={estilos.gradeCanto} />
      {semana.map((d) => {
        const ehHoje = d.data === hoje
        const nome = formatarDiaCurto(d.data).split(',')[0] ?? ''
        return (
          <button
            key={d.data}
            type="button"
            className={[
              estilos.gradeCabeca,
              d.data === dia ? estilos.gradeCabecaSelecionada : '',
              ehHoje ? estilos.hoje : '',
            ].join(' ')}
            aria-current={ehHoje ? 'date' : undefined}
            aria-label={`Abrir ${formatarDiaLongo(d.data)}`}
            onClick={() => onAbrirDia(d.data)}
          >
            <span>{ehHoje ? `${nome} · hoje` : nome}</span>{' '}
            <span className={estilos.numero}>
              {Number(d.data.slice(8, 10))}
            </span>
          </button>
        )
      })}

      <div className={estilos.gradeHoras} style={{ height: altura }}>
        {horas.map((h) => (
          <div key={h} className={estilos.gradeRotulo}>
            {rotuloDaHora(h)}
          </div>
        ))}
        {ate < 24 && (
          <div className={estilos.gradeRotuloFinal}>{rotuloDaHora(ate)}</div>
        )}
      </div>
      {semana.map((d) => (
        <div
          key={d.data}
          className={[
            estilos.gradeDia,
            d.data === hoje ? estilos.gradeDiaHoje : '',
          ].join(' ')}
          style={{ height: altura }}
        >
          {distribuirNaGrade(d.aulas).map(
            ({ aula, inicio, fim, coluna, colunas }) => {
              const cor = corDoAluno(aula.aluno_id)
              const nome = nomes.get(aula.aluno_id) ?? 'Aluno'
              // Aula curta (menos de 45 min): nome e horário numa linha só.
              const curta = fim - inicio < 45
              const riscada =
                aula.status === 'cancelada' || aula.status === 'remarcada'
              return (
                <button
                  key={aula.id}
                  type="button"
                  className={[
                    estilos.gradeAula,
                    curta ? estilos.gradeAulaCurta : '',
                    riscada ? estilos.gradeAulaRiscada : '',
                  ].join(' ')}
                  style={
                    {
                      top: ((inicio - de * 60) / 60) * ALTURA_DA_HORA,
                      height: Math.max(
                        22,
                        ((fim - inicio) / 60) * ALTURA_DA_HORA - 2,
                      ),
                      left: `calc(${(coluna / colunas) * 100}% + 2px)`,
                      width: `calc(${100 / colunas}% - 4px)`,
                      '--c': `var(--aluno-${cor})`,
                      '--cs': `var(--aluno-${cor}-soft)`,
                    } as React.CSSProperties
                  }
                  aria-label={`${nome}, ${formatarHora(aula.data_hora)}, ${fim - inicio} min. Abrir ${formatarDiaLongo(d.data)}`}
                  onClick={() => onAbrirDia(d.data)}
                >
                  <span className={estilos.gradeNome}>{nome}</span>
                  <span className={estilos.gradeMeta}>
                    {curta
                      ? formatarHora(aula.data_hora)
                      : `${formatarHora(aula.data_hora)} · ${fim - inicio}min`}
                  </span>
                  {!curta && (
                    <span className={estilos.gradeSelo}>
                      <SeloDaAula aula={aula} agora={agora} />
                    </span>
                  )}
                </button>
              )
            },
          )}
        </div>
      ))}
    </section>
  )
}
