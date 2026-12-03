import { useLayoutEffect, useRef, useState } from 'react'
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

/** Limites da altura de uma hora na grade, em px. */
const ALTURA_MINIMA = 40
const ALTURA_MAXIMA = 96
/** A partir de que altura do bloco (px) cabem o horário e o selo. */
const CABE_HORARIO = 34
const CABE_SELO = 56

/**
 * Altura de uma hora para a grade inteira caber na tela, do topo da grade até
 * o fim da janela. Refaz a conta quando a janela ou a página mudam de tamanho.
 */
function useAlturaDaHora(horas: number) {
  const corpo = useRef<HTMLDivElement>(null)
  const [altura, setAltura] = useState(56)
  useLayoutEffect(() => {
    function medir() {
      const el = corpo.current
      if (!el) return
      const caixa = el.getBoundingClientRect()
      const topo = caixa.top + window.scrollY
      // O que vem abaixo do corpo da grade: a borda e a margem da própria
      // grade e o respiro inferior dos contêineres até o <main>.
      let abaixo = 0
      const grade = el.parentElement
      if (grade) {
        abaixo += grade.getBoundingClientRect().bottom - caixa.bottom
        abaixo += parseFloat(getComputedStyle(grade).marginBottom) || 0
      }
      for (
        let pai = grade?.parentElement;
        pai && pai !== document.body;
        pai = pai.parentElement
      ) {
        const estilo = getComputedStyle(pai)
        abaixo +=
          (parseFloat(estilo.paddingBottom) || 0) +
          (parseFloat(estilo.borderBottomWidth) || 0)
        if (pai.tagName === 'MAIN') break
      }
      const livre = window.innerHeight - topo - abaixo
      const nova = Math.min(
        ALTURA_MAXIMA,
        Math.max(ALTURA_MINIMA, Math.floor(livre / horas)),
      )
      setAltura((atual) => (atual === nova ? atual : nova))
    }
    medir()
    window.addEventListener('resize', medir)
    const observador =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir)
    observador?.observe(document.body)
    return () => {
      window.removeEventListener('resize', medir)
      observador?.disconnect()
    }
  }, [horas])
  return { corpo, altura }
}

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
  const { corpo, altura: alturaDaHora } = useAlturaDaHora(horas.length)
  const altura = horas.length * alturaDaHora
  return (
    <section
      aria-label="Grade da semana"
      className={estilos.grade}
      style={
        {
          '--colunas': semana.length,
          '--altura-da-hora': `${alturaDaHora}px`,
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

      <div
        ref={corpo}
        className={estilos.gradeHoras}
        style={{ height: altura }}
      >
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
              const alturaDoBloco = Math.max(
                22,
                ((fim - inicio) / 60) * alturaDaHora - 2,
              )
              const riscada =
                aula.status === 'cancelada' || aula.status === 'remarcada'
              return (
                <button
                  key={aula.id}
                  type="button"
                  className={[
                    estilos.gradeAula,
                    riscada ? estilos.gradeAulaRiscada : '',
                  ].join(' ')}
                  style={
                    {
                      top: ((inicio - de * 60) / 60) * alturaDaHora,
                      height: alturaDoBloco,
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
                  {alturaDoBloco >= CABE_HORARIO && (
                    <span className={estilos.gradeMeta}>
                      {formatarHora(aula.data_hora)} · {fim - inicio}min
                    </span>
                  )}
                  {alturaDoBloco >= CABE_SELO && (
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
