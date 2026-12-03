import { CheckCircle, Plus } from 'iconoir-react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { AlunoDaLista } from '../../api/alunos'
import { useAulasDaSemana, type AulaDaAgenda } from '../../api/aulas'
import { gerarAulasAgendadas } from '../../api/horarios'
import { useGuia } from '../../api/guia'
import { useNotificacoes } from '../../api/notificacoes'
import { useSessao } from '../../auth/sessao-contexto'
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
import { formatarCreditos } from '../../lib/numeros'
import { AulaChip, Button, ErroDeCarga, SaldoBadge } from '../../ui'
import { PagamentoModal } from '../ficha/Modais'
import {
  LinhaAniversario,
  LinhaSaldo,
  LinhaSemRegistro,
} from '../notificacoes/Linhas'
import estilos from './Agenda.module.css'
import { BoasVindas } from './BoasVindas'
import { GradeDaSemana } from './GradeDaSemana'
import { SeloDaAula } from './selo'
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

type Visao = 'completa' | 'semana'

type Aba = 'semRegistro' | 'saldos' | 'aniversarios'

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
  const [abaEscolhida, setAbaEscolhida] = useState<Aba | null>(null)
  const geracaoFeita = useRef(false)
  const agora = useAgora()
  const hoje = hojeSP(agora)

  const pedido = params.get('dia')
  const dia = ehData(pedido) ? pedido : hoje
  const segunda = segundaDaSemana(dia)
  const aulasDaSemana = useAulasDaSemana(segunda)
  const notificacoes = useNotificacoes()
  const guia = useGuia()
  const { professor } = useSessao()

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

  // Ações necessárias: uma aba por tipo, cada uma com rolagem própria.
  const abas: {
    id: Aba
    rotulo: string
    vazio: string
    itens: React.ReactNode[]
  }[] = [
    {
      id: 'semRegistro',
      rotulo: 'Sem registro',
      vazio: 'Todas as aulas que já passaram estão registradas.',
      itens: notificacoes.semRegistro.map((a) => (
        <LinhaSemRegistro
          key={`aula-${a.id}`}
          aula={a}
          nome={alunos.get(a.aluno_id)?.nome ?? 'Aluno'}
          onAbrir={setJanela}
        />
      )),
    },
    {
      id: 'saldos',
      rotulo: 'Saldo',
      vazio: 'Nenhum aluno com saldo para cobrar.',
      itens: notificacoes.saldos.map((s) => (
        <LinhaSaldo key={`saldo-${s.aluno.id}`} item={s} onPagar={setPagando} />
      )),
    },
    {
      id: 'aniversarios',
      rotulo: 'Aniversários',
      vazio: 'Nenhum aniversário chegando.',
      itens: notificacoes.aniversarios.map((n) => (
        <LinhaAniversario
          key={`aniversario-${n.aluno.id}`}
          item={n}
          onDispensar={() => notificacoes.dispensarAniversario(n)}
        />
      )),
    },
  ]
  const totalDeAcoes = abas.reduce((t, a) => t + a.itens.length, 0)
  // Sem escolha do usuário, abre a primeira aba que tem algo.
  const aba =
    abaEscolhida ?? abas.find((a) => a.itens.length > 0)?.id ?? 'semRegistro'
  const abaAtual = abas.find((a) => a.id === aba) ?? abas[0]!
  const nomes = new Map(notificacoes.alunos.map((a) => [a.id, a.nome]))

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
          icon={<Plus />}
          onClick={() => setJanela({ tipo: 'nova', dia })}
        >
          Nova aula
        </Button>
      </header>

      {guia.visivel && (
        <BoasVindas
          guia={guia}
          nome={professor?.nome ?? ''}
          onRegistrarPagamento={setPagando}
        />
      )}

      {aulasDaSemana.isError && (
        <ErroDeCarga oQue="a agenda" consultas={[aulasDaSemana]} />
      )}

      <section
        aria-label="Semana"
        className={[
          estilos.semana,
          visao === 'semana' ? estilos.soNoCelular : '',
        ].join(' ')}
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
                aria-label={`${ehHoje ? `${nome} · hoje` : nome} ${Number(d.data.slice(8, 10))}, ver ${formatarDiaLongo(d.data)}`}
                onClick={() => irPara(d.data)}
              >
                <span>{ehHoje ? `${nome} · hoje` : nome}</span>{' '}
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
                {d.aulas.length === 0 && !aulasDaSemana.isError && (
                  <div className={estilos.semAulas}>
                    {aulasDaSemana.isPending ? 'Carregando…' : 'Sem aulas'}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </section>

      {visao === 'semana' && (
        <GradeDaSemana
          semana={semana}
          hoje={hoje}
          dia={dia}
          agora={agora}
          nomes={nomes}
          onAbrirDia={(data) => {
            irPara(data)
            setVisao('completa')
          }}
        />
      )}

      {visao === 'completa' && (
        <div className={estilos.baixo}>
          <section aria-label={formatarDiaLongo(dia)} className={estilos.dia}>
            <h2 className={estilos.tituloDoDia}>{formatarDiaLongo(dia)}</h2>
            {doDia.length === 0 ? (
              <div className={estilos.vazio}>
                {aulasDaSemana.isPending
                  ? 'Carregando…'
                  : aulasDaSemana.isError
                    ? ''
                    : 'Sem aulas neste dia.'}
              </div>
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
                <ErroDeCarga
                  oQue="as ações"
                  consultas={notificacoes.consultas}
                />
              ) : totalDeAcoes === 0 ? (
                notificacoes.carregando ? (
                  <div className={estilos.vazio}>Carregando…</div>
                ) : (
                  <TudoEmDia
                    titulo="Pendências concluídas!"
                    texto="Nada a fazer por aqui. Aproveite para preparar as próximas aulas."
                  />
                )
              ) : (
                <>
                  <div
                    className={estilos.abas}
                    role="tablist"
                    aria-label="Tipos de ação"
                  >
                    {abas.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        role="tab"
                        id={`aba-${a.id}`}
                        aria-selected={a.id === aba}
                        aria-controls="painel-de-acoes"
                        className={a.id === aba ? estilos.abaLigada : undefined}
                        onClick={() => setAbaEscolhida(a.id)}
                      >
                        {a.rotulo}
                        <span className={estilos.contagem}>
                          {a.itens.length}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div
                    id="painel-de-acoes"
                    role="tabpanel"
                    aria-labelledby={`aba-${aba}`}
                    tabIndex={0}
                    className={estilos.acoes}
                  >
                    {abaAtual.itens.length === 0 ? (
                      <TudoEmDia titulo="Tudo em dia!" texto={abaAtual.vazio} />
                    ) : (
                      abaAtual.itens
                    )}
                  </div>
                  <Link to="/notificacoes" className={estilos.verTodas}>
                    Ver todas ({totalDeAcoes})
                  </Link>
                </>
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

/** Estado vazio das Ações necessárias: nada pendente. */
function TudoEmDia({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className={estilos.tudoEmDia} role="status">
      <CheckCircle className={estilos.iconeTudoEmDia} />
      <b>{titulo}</b>
      <span>{texto}</span>
    </div>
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
      <SeloDaAula aula={aula} agora={agora} />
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
