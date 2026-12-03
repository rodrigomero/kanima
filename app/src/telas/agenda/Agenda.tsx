import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { AlunoDaLista } from '../../api/alunos'
import { useAulasDaSemana, type AulaDaAgenda } from '../../api/aulas'
import { gerarAulasAgendadas } from '../../api/horarios'
import { useNotificacoes } from '../../api/notificacoes'
import { corDoAluno } from '../../lib/cores'
import {
  adicionarDias,
  dataDoInstante,
  ehData,
  formatarDiaCurto,
  formatarDiaLongo,
  formatarHora,
  hojeSP,
  minutosDoDia,
} from '../../lib/datas'
import {
  linkDeParabens,
  rotuloDoSaldo,
  textoDoAniversario,
  textoDoSaldo,
} from '../../lib/notificacoes'
import { formatarCreditos } from '../../lib/numeros'
import {
  ActionRow,
  AulaChip,
  Badge,
  Button,
  Notice,
  SaldoBadge,
} from '../../ui'
import { PagamentoModal } from '../ficha/Modais'
import estilos from './Agenda.module.css'
import { useAgora } from './useAgora'
import { JanelasDeAula, type JanelaDeAula } from './JanelasDeAula'
import {
  ehSemRegistro,
  faixaDeHoras,
  montarSemana,
  resumirDia,
  rotuloDaHora,
  rotuloDaSemana,
  segundaDaSemana,
} from './semana'

const MAXIMO_DE_ACOES = 5

type Visao = 'completa' | 'semana'

function selo(aula: AulaDaAgenda, agora: Date) {
  switch (aula.status) {
    case 'agendada':
      return ehSemRegistro(aula, agora) ? (
        <Badge tone="warn">Sem registro</Badge>
      ) : (
        <Badge tone="info">Agendada</Badge>
      )
    case 'realizada':
      return <Badge tone="ok">Realizada</Badge>
    case 'falta_aluno':
      return <Badge tone="warn">Falta do aluno</Badge>
    case 'cancelada':
      return <Badge tone="neutral">Cancelada</Badge>
    case 'remarcada':
      return <Badge tone="neutral">Remarcada</Badge>
  }
}

function horaFinal(aula: AulaDaAgenda): string {
  const fim = new Date(
    new Date(aula.data_hora).getTime() + (aula.duracao_min ?? 60) * 60_000,
  )
  return formatarHora(fim)
}

export function Agenda() {
  const [params, setParams] = useSearchParams()
  const cliente = useQueryClient()
  const [visao, setVisao] = useState<Visao>('completa')
  const [janela, setJanela] = useState<JanelaDeAula | null>(null)
  const [pagando, setPagando] = useState<AlunoDaLista | null>(null)
  const geracaoFeita = useRef(false)
  const agora = useAgora()
  const hoje = hojeSP(agora)

  const pedido = params.get('dia')
  const dia = ehData(pedido) ? pedido : hoje
  const segunda = segundaDaSemana(dia)
  const aulasDaSemana = useAulasDaSemana(segunda)
  const notificacoes = useNotificacoes()

  // Ao abrir, completa as aulas das próximas 4 semanas (uma vez por abertura).
  useEffect(() => {
    if (geracaoFeita.current) return
    geracaoFeita.current = true
    void gerarAulasAgendadas()
      .then(() => cliente.invalidateQueries({ queryKey: ['aulas'] }))
      .catch(() => undefined)
  }, [cliente])

  const alunos = new Map(notificacoes.alunos.map((a) => [a.id, a]))
  const aulas = aulasDaSemana.data ?? []
  const semana = montarSemana(aulas, segunda)
  const doDia = aulas
    .filter((a) => dataDoInstante(a.data_hora) === dia)
    .sort((a, b) => a.data_hora.localeCompare(b.data_hora))
  const resumo = resumirDia(doDia)
  const horas = faixaDeHoras(doDia)

  function irPara(data: string) {
    setParams({ dia: data })
  }

  const primeira = doDia[0]
  const ultimaFim = doDia.reduce(
    (maior, a) =>
      Math.max(maior, minutosDoDia(a.data_hora) + (a.duracao_min ?? 60)),
    0,
  )
  const faixaDoDia = primeira
    ? `${formatarHora(primeira.data_hora)} às ${String(Math.floor(ultimaFim / 60) % 24).padStart(2, '0')}:${String(ultimaFim % 60).padStart(2, '0')}`
    : ''

  // Ações necessárias: sem registro, saldo, aniversário (no máximo 5).
  const acoes: React.ReactNode[] = []
  for (const a of notificacoes.semRegistro) {
    const aluno = alunos.get(a.aluno_id)
    acoes.push(
      <ActionRow
        key={`aula-${a.id}`}
        tone="pending"
        badge="Sem registro"
        title={aluno?.nome ?? 'Aluno'}
        meta={`${formatarDiaCurto(a.data_hora)} às ${formatarHora(a.data_hora)} · já passou e não foi marcada`}
      >
        <Button
          size="sm"
          variant="primary"
          onClick={() => setJanela({ tipo: 'realizada', aula: a })}
        >
          Realizada
        </Button>
        <Button size="sm" onClick={() => setJanela({ tipo: 'falta', aula: a })}>
          Falta
        </Button>
      </ActionRow>,
    )
  }
  for (const s of notificacoes.saldos) {
    acoes.push(
      <ActionRow
        key={`saldo-${s.aluno.id}`}
        tone={s.tom}
        badge={rotuloDoSaldo(s.tom)}
        title={s.aluno.nome}
        meta={textoDoSaldo(s.tom, s.aluno.saldo, s.aluno.limite_alerta)}
      >
        <Button size="sm" variant="primary" onClick={() => setPagando(s.aluno)}>
          Registrar pagamento
        </Button>
      </ActionRow>,
    )
  }
  for (const n of notificacoes.aniversarios) {
    const parabens = linkDeParabens(n.aluno.responsavel?.celular, n.aluno.nome)
    acoes.push(
      <ActionRow
        key={`aniversario-${n.aluno.id}`}
        tone="info"
        badge="Aniversário"
        title={textoDoAniversario(n)}
        meta={
          n.aluno.temas_interesses
            ? `Temas favoritos: ${n.aluno.temas_interesses}`
            : undefined
        }
      >
        {parabens && (
          <Button
            size="sm"
            variant="primary"
            onClick={() =>
              window.open(parabens, '_blank', 'noopener,noreferrer')
            }
          >
            Parabenizar
          </Button>
        )}
        <Button size="sm" onClick={() => notificacoes.dispensarAniversario(n)}>
          Dispensar
        </Button>
      </ActionRow>,
    )
  }

  return (
    <>
      <header className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>Agenda</h1>
        <Button size="sm" onClick={() => irPara(adicionarDias(segunda, -7))}>
          Semana anterior
        </Button>
        <span className={estilos.rotuloSemana} aria-live="polite">
          {rotuloDaSemana(semana)}
        </span>
        <Button size="sm" onClick={() => irPara(adicionarDias(segunda, 7))}>
          Próxima semana
        </Button>
        <Button size="sm" onClick={() => irPara(hoje)}>
          Hoje
        </Button>
        <span className={estilos.espaco} />
        <div className={estilos.seg} role="group" aria-label="Visão">
          {(
            [
              ['completa', 'Semana e dia'],
              ['semana', 'Só a semana'],
            ] as const
          ).map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              className={visao === valor ? estilos.ligado : undefined}
              aria-pressed={visao === valor}
              onClick={() => setVisao(valor)}
            >
              {texto}
            </button>
          ))}
        </div>
        <Button
          variant="primary"
          onClick={() => setJanela({ tipo: 'nova', dia })}
        >
          Nova aula
        </Button>
      </header>

      {aulasDaSemana.isError && (
        <Notice tone="danger">
          Não foi possível carregar a agenda. Tente de novo.
        </Notice>
      )}

      <section
        aria-label="Semana"
        className={estilos.semana}
        style={{ '--colunas': semana.length } as React.CSSProperties}
      >
        {semana.map((d) => {
          const ehHoje = d.data === hoje
          const selecionado = d.data === dia
          const nome = formatarDiaCurto(d.data).split(',')[0] ?? ''
          return (
            <div
              key={d.data}
              className={[
                estilos.coluna,
                selecionado ? estilos.selecionada : '',
                ehHoje ? estilos.hoje : '',
              ].join(' ')}
            >
              <button
                type="button"
                className={estilos.cabecaDoDia}
                aria-current={ehHoje ? 'date' : undefined}
                aria-pressed={selecionado}
                aria-label={`Ver ${formatarDiaLongo(d.data)}`}
                onClick={() => irPara(d.data)}
              >
                <span>{ehHoje ? `${nome} · hoje` : nome}</span>
                <span className={estilos.numero}>
                  {Number(d.data.slice(8, 10))}
                </span>
              </button>
              <div className={estilos.chips}>
                {d.aulas.map((a) => (
                  <AulaChip
                    key={a.id}
                    time={formatarHora(a.data_hora)}
                    name={alunos.get(a.aluno_id)?.nome ?? 'Aluno'}
                    detail={`${a.duracao_min ?? 60}min`}
                    color={corDoAluno(a.aluno_id)}
                    status={a.status}
                    pending={ehSemRegistro(a, agora)}
                    onClick={() => irPara(d.data)}
                  />
                ))}
                {d.aulas.length === 0 && (
                  <div className={estilos.semAulas}>Sem aulas</div>
                )}
              </div>
            </div>
          )
        })}
      </section>

      {visao === 'completa' && (
        <div className={estilos.baixo}>
          <section aria-label={formatarDiaLongo(dia)} className={estilos.dia}>
            <h2 className={estilos.tituloDoDia}>{formatarDiaLongo(dia)}</h2>
            {doDia.length === 0 ? (
              <div className={estilos.vazio}>Sem aulas neste dia.</div>
            ) : (
              <>
                <div className={estilos.subDoDia}>
                  {doDia.length} aula(s) · das {faixaDoDia}
                </div>
                {horas.map((h) => {
                  const nestaHora = doDia.filter(
                    (a) => Math.floor(minutosDoDia(a.data_hora) / 60) === h,
                  )
                  return (
                    <div key={h} className={estilos.hora}>
                      <div className={estilos.rotuloHora}>
                        {rotuloDaHora(h)}
                      </div>
                      {nestaHora.length === 0 ? (
                        <div className={estilos.livre}>Livre</div>
                      ) : (
                        <div className={estilos.aulasDaHora}>
                          {nestaHora.map((a) => (
                            <CartaoDaAula
                              key={a.id}
                              aula={a}
                              aluno={alunos.get(a.aluno_id)}
                              agora={agora}
                              onAbrir={setJanela}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </>
            )}
          </section>

          <aside aria-label="Resumo e ações" className={estilos.lateral}>
            <section className={estilos.cartao}>
              <h2 className={estilos.tituloDoCartao}>Resumo do dia</h2>
              <div className={estilos.resumo}>
                <span>Aulas</span>
                <b>{resumo.aulas}</b>
              </div>
              <div className={estilos.resumo}>
                <span>Créditos previstos</span>
                <b>{formatarCreditos(resumo.creditosPrevistos)}</b>
              </div>
              <div className={estilos.resumo}>
                <span>Registradas</span>
                <b>
                  {resumo.registradas} de {resumo.aulas}
                </b>
              </div>
            </section>

            <section className={estilos.cartao}>
              <h2 className={estilos.tituloDoCartao}>Ações necessárias</h2>
              {notificacoes.erro ? (
                <Notice tone="danger">
                  Não foi possível carregar as ações. Tente de novo.
                </Notice>
              ) : acoes.length === 0 ? (
                <div className={estilos.vazio}>
                  {notificacoes.carregando
                    ? 'Carregando…'
                    : 'Nenhuma ação necessária.'}
                </div>
              ) : (
                <div className={estilos.acoes}>
                  {acoes.slice(0, MAXIMO_DE_ACOES)}
                </div>
              )}
              {acoes.length > 0 && (
                <Link to="/notificacoes" className={estilos.verTodas}>
                  Ver todas ({acoes.length})
                </Link>
              )}
            </section>
          </aside>
        </div>
      )}

      <JanelasDeAula
        janela={janela}
        onClose={() => setJanela(null)}
        onAbrir={setJanela}
        onIrParaDia={irPara}
      />
      {pagando && (
        <PagamentoModal aluno={pagando} onClose={() => setPagando(null)} />
      )}
    </>
  )
}

function CartaoDaAula({
  aula,
  aluno,
  agora,
  onAbrir,
}: {
  aula: AulaDaAgenda
  aluno: AlunoDaLista | undefined
  agora: Date
  onAbrir: (j: JanelaDeAula) => void
}) {
  const cor = corDoAluno(aula.aluno_id)
  const abertas = aula.status === 'agendada'
  const registrada =
    aula.status === 'realizada' ||
    aula.status === 'falta_aluno' ||
    aula.status === 'cancelada'
  return (
    <div
      className={estilos.aula}
      style={
        {
          '--c': `var(--aluno-${cor})`,
          '--cs': `var(--aluno-${cor}-soft)`,
        } as React.CSSProperties
      }
    >
      <div className={estilos.info}>
        <div className={estilos.nome}>
          {aluno?.nome ?? 'Aluno'}{' '}
          <span className={estilos.horario}>
            · {formatarHora(aula.data_hora)} às {horaFinal(aula)}
          </span>
        </div>
        <div className={estilos.meta}>
          {aula.duracao_min ?? 60} min · {formatarCreditos(aula.creditos)}{' '}
          crédito(s) · {aula.horario_id ? 'série' : 'avulsa'}
        </div>
        {aula.status === 'realizada' && aula.conteudo && (
          <div className={estilos.texto}>{aula.conteudo}</div>
        )}
        {(aula.status === 'falta_aluno' || aula.status === 'cancelada') &&
          aula.motivo && (
            <div className={estilos.texto}>Motivo: {aula.motivo}</div>
          )}
        {aula.status === 'remarcada' && aula.remarcada_para && (
          <div className={estilos.texto}>
            para {formatarDiaCurto(aula.remarcada_para.data_hora)} às{' '}
            {formatarHora(aula.remarcada_para.data_hora)}
          </div>
        )}
        {aluno && (
          <div className={estilos.saldo}>
            <span>Saldo</span>
            <SaldoBadge value={aluno.saldo} limit={aluno.limite_alerta} />
            {aluno.saldo >= 0 && aluno.saldo < aluno.limite_alerta && (
              <span className={estilos.avisoDeSaldo}>
                abaixo do limite de alerta
              </span>
            )}
          </div>
        )}
      </div>
      {selo(aula, agora)}
      {abertas && (
        <div className={estilos.botoes}>
          <Button
            size="sm"
            variant="primary"
            onClick={() => onAbrir({ tipo: 'realizada', aula })}
          >
            Realizada
          </Button>
          <Button size="sm" onClick={() => onAbrir({ tipo: 'falta', aula })}>
            Falta
          </Button>
          <Button size="sm" onClick={() => onAbrir({ tipo: 'remarcar', aula })}>
            Remarcar
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => onAbrir({ tipo: 'cancelar', aula })}
          >
            Cancelar
          </Button>
        </div>
      )}
      {registrada && (
        <div className={estilos.botoes}>
          <Button size="sm" onClick={() => onAbrir({ tipo: 'alterar', aula })}>
            Alterar registro
          </Button>
        </div>
      )}
    </div>
  )
}
