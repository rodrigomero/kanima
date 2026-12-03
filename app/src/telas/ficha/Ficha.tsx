import {
  Calendar,
  Clock,
  HandCash,
  NavArrowLeft,
  NavArrowRight,
  OpenBook,
  Plus,
  StatsUpSquare,
  Wallet,
} from 'iconoir-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useAlunos } from '../../api/alunos'
import { useAulasAgendadasDoAluno, type AulaDaAgenda } from '../../api/aulas'
import {
  useFicha,
  useResumoDoMes,
  type FichaDoAluno,
  type LinhaDoExtrato,
} from '../../api/ficha'
import {
  adicionarDias,
  dataDoInstante,
  diaRelativo,
  formatarDiaCurto,
  formatarHora,
  hojeSP,
  limitesDoMes,
  nomeDoMes,
} from '../../lib/datas'
import { formatarCreditos, formatarReais } from '../../lib/numeros'
import { Button, ErroDeCarga, Notice, tomDoSaldo } from '../../ui'
import { AlunoModal } from '../alunos/AlunoModal'
import { AtivoModal } from '../alunos/AtivoModal'
import { JanelasDeAula, type JanelaDeAula } from '../agenda/JanelasDeAula'
import { useAgora } from '../agenda/useAgora'
import { HorariosAba } from './Abas'
import { AulasAba } from './AulasAba'
import { coberturaDoSaldo } from './aulas'
import { ExtratoAba } from './ExtratoAba'
import estilos from './Ficha.module.css'
import { AjusteModal, EstornoModal, PagamentoModal } from './Modais'
import { Perfil } from './Perfil'
import { ResponsavelModal } from './ResponsavelModal'

const ABAS = [
  { valor: 'aulas', rotulo: 'Aulas', icone: <OpenBook /> },
  { valor: 'extrato', rotulo: 'Extrato de créditos', icone: <Wallet /> },
  { valor: 'horarios', rotulo: 'Horários fixos', icone: <Clock /> },
] as const
type Aba = (typeof ABAS)[number]['valor']

function abaDaUrl(valor: string | null): Aba {
  return ABAS.find((a) => a.valor === valor)?.valor ?? 'aulas'
}

type Janela =
  | { tipo: 'pagamento' }
  | { tipo: 'ajuste' }
  | { tipo: 'estorno'; lancamento: LinhaDoExtrato }
  | { tipo: 'editar' }
  | { tipo: 'responsavel' }
  | { tipo: 'ativo' }

const creditos = (v: number) =>
  `${formatarCreditos(v)} ${Math.abs(v) < 2 ? 'crédito' : 'créditos'}`

function Voltar() {
  return (
    <Link className={estilos.voltar} to="/alunos">
      <NavArrowLeft aria-hidden="true" />
      Voltar para Alunos
    </Link>
  )
}

export function Ficha() {
  const { id } = useParams()
  const ficha = useFicha(id)

  if (ficha.isPending) {
    return <div className={estilos.centro}>Carregando…</div>
  }
  if (ficha.isError) {
    return (
      <>
        <Voltar />
        <ErroDeCarga oQue="o aluno" consultas={[ficha]} />
      </>
    )
  }
  if (!ficha.data) {
    return (
      <>
        <Voltar />
        <Notice tone="warn">Aluno não encontrado.</Notice>
      </>
    )
  }
  return <FichaCarregada key={ficha.data.id} ficha={ficha.data} />
}

function FichaCarregada({ ficha }: { ficha: FichaDoAluno }) {
  const agora = useAgora()
  const hoje = hojeSP(agora)
  const navegar = useNavigate()
  const todos = useAlunos()
  const agendadas = useAulasAgendadasDoAluno(ficha.id)
  const [params, setParams] = useSearchParams()
  const aba = abaDaUrl(params.get('aba'))
  const [janela, setJanela] = useState<Janela | null>(null)
  const [janelaDeAula, setJanelaDeAula] = useState<JanelaDeAula | null>(null)
  const fechar = () => setJanela(null)

  const irmaos = ficha.responsavel_id
    ? (todos.data ?? [])
        .filter(
          (a) => a.responsavel_id === ficha.responsavel_id && a.id !== ficha.id,
        )
        .map((a) => ({ id: a.id, nome: a.nome }))
    : []

  const todasAgendadas = agendadas.data ?? []
  const semRegistro = todasAgendadas.filter(
    (a) => new Date(a.data_hora) < agora,
  )
  const futuras = todasAgendadas.filter((a) => new Date(a.data_hora) >= agora)
  const cobertura = coberturaDoSaldo(ficha.saldo, semRegistro, futuras)

  return (
    <>
      <Voltar />

      <div className={estilos.ficha}>
        <Perfil
          ficha={ficha}
          hoje={hoje}
          irmaos={irmaos}
          onEditar={() => setJanela({ tipo: 'editar' })}
          onEditarResponsavel={() => setJanela({ tipo: 'responsavel' })}
          onAtivo={() => setJanela({ tipo: 'ativo' })}
        />

        <div className={estilos.principal}>
          <div className={estilos.acoes}>
            <Button
              icon={<Plus />}
              onClick={() =>
                setJanelaDeAula({ tipo: 'nova', dia: hoje, alunoId: ficha.id })
              }
              disabled={!ficha.ativo}
              title={ficha.ativo ? undefined : 'Aluno inativo'}
            >
              Nova aula
            </Button>
            <Button
              variant="primary"
              icon={<HandCash />}
              onClick={() => setJanela({ tipo: 'pagamento' })}
            >
              Registrar pagamento
            </Button>
          </div>

          <section className={estilos.resumo} aria-label="Resumo">
            <CartaoDoSaldo
              ficha={ficha}
              carregando={agendadas.isPending}
              futuras={futuras}
              cobertas={cobertura.cobertas}
              ate={cobertura.ate}
              hoje={hoje}
            />
            <CartaoDaProximaAula futuras={futuras} hoje={hoje} />
            <CartaoDoMes alunoId={ficha.id} hoje={hoje} />
          </section>

          <div
            className={estilos.abas}
            role="tablist"
            aria-label="Seções da ficha"
          >
            {ABAS.map((a) => (
              <button
                key={a.valor}
                type="button"
                role="tab"
                aria-selected={aba === a.valor}
                className={`${estilos.aba} ${aba === a.valor ? estilos.abaAtiva : ''}`}
                onClick={() => setParams({ aba: a.valor }, { replace: true })}
              >
                {a.icone}
                {a.rotulo}
                {a.valor === 'aulas' && semRegistro.length > 0 && (
                  <span
                    className={estilos.contador}
                    aria-label={`${semRegistro.length} sem registro`}
                  >
                    {semRegistro.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {aba === 'aulas' && (
            <AulasAba
              alunoId={ficha.id}
              cobrarFalta={ficha.cobrar_falta}
              futuras={futuras}
              semCredito={cobertura.semCredito}
              agora={agora}
              onJanela={setJanelaDeAula}
            />
          )}
          {aba === 'extrato' && (
            <ExtratoAba
              alunoId={ficha.id}
              onAjuste={() => setJanela({ tipo: 'ajuste' })}
              onEstornar={(lancamento) =>
                setJanela({ tipo: 'estorno', lancamento })
              }
            />
          )}
          {aba === 'horarios' && <HorariosAba ficha={ficha} hoje={hoje} />}
        </div>
      </div>

      <JanelasDeAula
        janela={janelaDeAula}
        onClose={() => setJanelaDeAula(null)}
        onAbrir={setJanelaDeAula}
        onIrParaDia={(d) => void navegar(`/agenda?dia=${d}`)}
      />
      {janela?.tipo === 'pagamento' && (
        <PagamentoModal aluno={ficha} onClose={fechar} />
      )}
      {janela?.tipo === 'ajuste' && (
        <AjusteModal aluno={ficha} onClose={fechar} />
      )}
      {janela?.tipo === 'estorno' && (
        <EstornoModal
          lancamento={janela.lancamento}
          alunoNome={ficha.nome}
          onClose={fechar}
        />
      )}
      {janela?.tipo === 'editar' && (
        <AlunoModal aluno={ficha} onClose={fechar} />
      )}
      {janela?.tipo === 'responsavel' && ficha.responsavel && (
        <ResponsavelModal responsavel={ficha.responsavel} onClose={fechar} />
      )}
      {janela?.tipo === 'ativo' && (
        <AtivoModal aluno={ficha} onClose={fechar} />
      )}
    </>
  )
}

const SITUACAO = {
  ok: 'Em dia.',
  warn: 'Abaixo do limite.',
  danger: 'Devendo aulas.',
} as const

function CartaoDoSaldo({
  ficha,
  carregando,
  futuras,
  cobertas,
  ate,
  hoje,
}: {
  ficha: FichaDoAluno
  carregando: boolean
  futuras: AulaDaAgenda[]
  cobertas: number
  ate: string | null
  hoje: string
}) {
  const tom = tomDoSaldo(ficha.saldo, ficha.limite_alerta)
  let previsao = ''
  if (!carregando) {
    if (futuras.length === 0) previsao = 'Sem aulas agendadas.'
    else if (cobertas === 0) previsao = 'Não cobre a próxima aula.'
    else if (ate) {
      const dia = diaRelativo(dataDoInstante(ate), hoje)
      previsao =
        cobertas === futuras.length
          ? `Cobre todas as ${cobertas} aulas agendadas, até ${dia}.`
          : `Dá para ${cobertas === 1 ? '1 aula' : `${cobertas} aulas`}, até ${dia}.`
    }
  }
  return (
    <div
      className={`${estilos.cartao} ${estilos.saldo} ${estilos[`saldo_${tom}`]}`}
    >
      <div className={estilos.tituloDoCartao}>
        <Wallet aria-hidden="true" />
        Saldo
      </div>
      <div className={estilos.numeroDoSaldo}>
        {formatarCreditos(ficha.saldo)}
        <small>{Math.abs(ficha.saldo) < 2 ? 'crédito' : 'créditos'}</small>
      </div>
      <div className={estilos.detalhe}>
        <b className={estilos.situacao}>{SITUACAO[tom]}</b> {previsao}
      </div>
    </div>
  )
}

function CartaoDaProximaAula({
  futuras,
  hoje,
}: {
  futuras: AulaDaAgenda[]
  hoje: string
}) {
  const [proxima, depois] = futuras
  return (
    <div className={estilos.cartao}>
      <div className={estilos.tituloDoCartao}>
        <Calendar aria-hidden="true" />
        Próxima aula
      </div>
      {proxima ? (
        <>
          <div className={estilos.valor}>
            {diaRelativo(dataDoInstante(proxima.data_hora), hoje)} ·{' '}
            {formatarHora(proxima.data_hora)}
          </div>
          <div className={estilos.detalhe}>
            {[
              proxima.duracao_min ? `${proxima.duracao_min} min` : null,
              creditos(proxima.creditos),
            ]
              .filter(Boolean)
              .join(' · ')}
            {depois && (
              <>
                <br />
                Depois: {formatarDiaCurto(depois.data_hora)} ·{' '}
                {formatarHora(depois.data_hora)}
              </>
            )}
          </div>
        </>
      ) : (
        <div className={estilos.valor}>Sem aulas agendadas</div>
      )}
    </div>
  )
}

function CartaoDoMes({ alunoId, hoje }: { alunoId: string; hoje: string }) {
  const mesAtual = limitesDoMes(hoje).inicio
  const [mes, setMes] = useState(mesAtual)
  const resumo = useResumoDoMes(alunoId, mes)
  const m = resumo.data
  const anterior = limitesDoMes(adicionarDias(mes, -1)).inicio
  const seguinte = adicionarDias(limitesDoMes(mes).fim, 1)
  const ano = mes.slice(0, 4) === hoje.slice(0, 4) ? '' : ` ${mes.slice(0, 4)}`

  return (
    <div className={estilos.cartao}>
      <div className={estilos.tituloDoCartao}>
        <StatsUpSquare aria-hidden="true" />
        <span aria-live="polite">
          {nomeDoMes(mes)}
          {ano}
        </span>
        <span className={estilos.setas}>
          <button
            type="button"
            aria-label="Mês anterior"
            onClick={() => setMes(anterior)}
          >
            <NavArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Próximo mês"
            onClick={() => setMes(seguinte)}
            disabled={mes >= mesAtual}
          >
            <NavArrowRight aria-hidden="true" />
          </button>
        </span>
      </div>
      {m ? (
        <>
          <div className={estilos.valor}>
            {m.aulasRealizadas} {m.aulasRealizadas === 1 ? 'aula' : 'aulas'}
            {m.faltas > 0 &&
              ` · ${m.faltas} ${m.faltas === 1 ? 'falta' : 'faltas'}`}
          </div>
          <div className={estilos.detalhe}>
            {m.pagamentos === 0 ? (
              'Nenhum pagamento no mês'
            ) : (
              <>
                {formatarReais(m.valorRecebido)} recebidos em {m.pagamentos}{' '}
                {m.pagamentos === 1 ? 'pagamento' : 'pagamentos'}
                <br />
                {m.diferenca === 0 ? (
                  'Sem diferença para o nominal'
                ) : (
                  <>
                    <b className={estilos.diferenca}>
                      {formatarReais(Math.abs(m.diferenca))}{' '}
                      {m.diferenca < 0 ? 'de desconto' : 'acima'}
                    </b>{' '}
                    do nominal
                  </>
                )}
              </>
            )}
          </div>
        </>
      ) : resumo.isError ? (
        <ErroDeCarga oQue="o resumo" consultas={[resumo]} />
      ) : (
        <div className={estilos.valor}>…</div>
      )}
    </div>
  )
}
