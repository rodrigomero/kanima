import { HandCash } from 'iconoir-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useAlunos } from '../../api/alunos'
import { useAtualizarAluno } from '../../api/alunos'
import {
  useFicha,
  useProximaAula,
  useResumoDoMes,
  type FichaDoAluno,
  type LinhaDoExtrato,
} from '../../api/ficha'
import { corDoAluno } from '../../lib/cores'
import {
  adicionarDias,
  calcularIdade,
  formatarData,
  formatarDiaCurto,
  formatarHora,
  hojeSP,
  nomeDoMes,
} from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { formatarCreditos, formatarReais } from '../../lib/numeros'
import {
  Badge,
  Button,
  ErroDeCarga,
  Modal,
  Notice,
  SaldoBox,
  useToast,
} from '../../ui'
import { AlunoModal } from '../alunos/AlunoModal'
import { DadosAba, HorariosAba, ResponsavelAba } from './Abas'
import { ExtratoAba } from './ExtratoAba'
import estilos from './Ficha.module.css'
import { AjusteModal, EstornoModal, PagamentoModal } from './Modais'
import { ResponsavelModal } from './ResponsavelModal'

const ABAS = [
  { valor: 'extrato', rotulo: 'Extrato de créditos' },
  { valor: 'horarios', rotulo: 'Horários fixos' },
  { valor: 'dados', rotulo: 'Dados do aluno' },
  { valor: 'responsavel', rotulo: 'Responsável' },
] as const
type Aba = (typeof ABAS)[number]['valor']

function abaDaUrl(valor: string | null): Aba {
  return ABAS.find((a) => a.valor === valor)?.valor ?? 'extrato'
}

type Janela =
  | { tipo: 'pagamento' }
  | { tipo: 'ajuste' }
  | { tipo: 'estorno'; lancamento: LinhaDoExtrato }
  | { tipo: 'editar' }
  | { tipo: 'responsavel' }
  | { tipo: 'ativo' }

export function Ficha() {
  const { id } = useParams()
  const ficha = useFicha(id)

  if (ficha.isPending) {
    return <div className={estilos.centro}>Carregando…</div>
  }
  if (ficha.isError) {
    return (
      <>
        <Link className={estilos.voltar} to="/alunos">
          Voltar para Alunos
        </Link>
        <ErroDeCarga oQue="o aluno" consultas={[ficha]} />
      </>
    )
  }
  if (!ficha.data) {
    return (
      <>
        <Link className={estilos.voltar} to="/alunos">
          Voltar para Alunos
        </Link>
        <Notice tone="warn">Aluno não encontrado.</Notice>
      </>
    )
  }
  return <FichaCarregada ficha={ficha.data} />
}

function diaRelativo(data: string, hoje: string): string {
  if (data === hoje) return 'Hoje'
  if (data === adicionarDias(hoje, 1)) return 'Amanhã'
  return formatarDiaCurto(data)
}

function FichaCarregada({ ficha }: { ficha: FichaDoAluno }) {
  const hoje = hojeSP()
  const toast = useToast()
  const atualizar = useAtualizarAluno()
  const todos = useAlunos()
  const proxima = useProximaAula(ficha.id)
  const resumo = useResumoDoMes(ficha.id, hoje)
  const [params, setParams] = useSearchParams()
  const aba = abaDaUrl(params.get('aba'))
  const [janela, setJanela] = useState<Janela | null>(null)
  const [erroDoAtivo, setErroDoAtivo] = useState<string | null>(null)
  const fechar = () => {
    setJanela(null)
    setErroDoAtivo(null)
  }

  const idade = ficha.data_nascimento
    ? calcularIdade(ficha.data_nascimento, hoje)
    : null
  const irmaos = ficha.responsavel_id
    ? (todos.data ?? [])
        .filter(
          (a) => a.responsavel_id === ficha.responsavel_id && a.id !== ficha.id,
        )
        .map((a) => a.nome)
    : []

  async function alternarAtivo() {
    setErroDoAtivo(null)
    try {
      await atualizar.mutateAsync({ id: ficha.id, ativo: !ficha.ativo })
    } catch (e) {
      setErroDoAtivo(mensagemDeErro(e))
      return
    }
    toast.mostrar(
      ficha.ativo
        ? 'Aluno desativado. O histórico foi mantido.'
        : 'Aluno reativado.',
    )
    fechar()
  }

  const aula = proxima.data
  const diaDaAula = aula ? formatarDiaCurto(aula.data_hora) : ''
  const dataDaAula = aula ? hojeSP(new Date(aula.data_hora)) : ''
  const r = ficha.responsavel
  const m = resumo.data

  return (
    <>
      <Link className={estilos.voltar} to="/alunos">
        Voltar para Alunos
      </Link>

      <header className={estilos.cabecalho}>
        <div className={estilos.identidade}>
          <div className={estilos.linhaDoNome}>
            <span
              className={estilos.ponto}
              style={{ background: `var(--aluno-${corDoAluno(ficha.id)})` }}
              aria-hidden="true"
            />
            <h1 className={estilos.nome}>{ficha.nome}</h1>
            <Badge tone={ficha.ativo ? 'ok' : 'neutral'}>
              {ficha.ativo ? 'Ativa' : 'Inativa'}
            </Badge>
          </div>
          <div className={estilos.meta}>
            {[
              ficha.escola,
              ficha.serie,
              idade !== null ? `${idade} anos` : null,
              ficha.data_vinculo
                ? `aluno desde ${formatarData(ficha.data_vinculo)}`
                : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>
        <div className={estilos.acoes}>
          <Button onClick={() => setJanela({ tipo: 'editar' })}>
            Editar dados
          </Button>
          <Button onClick={() => setJanela({ tipo: 'ativo' })}>
            {ficha.ativo ? 'Desativar aluno' : 'Reativar aluno'}
          </Button>
          <Button
            variant="primary"
            icon={<HandCash />}
            onClick={() => setJanela({ tipo: 'pagamento' })}
          >
            Registrar pagamento
          </Button>
        </div>
      </header>

      <section className={estilos.resumo} aria-label="Resumo">
        <div className={`${estilos.cartao} ${estilos.saldo}`}>
          <SaldoBox value={ficha.saldo} limit={ficha.limite_alerta} />
        </div>
        <div className={`${estilos.cartao} ${estilos.kpi}`}>
          <div className={estilos.kpiTitulo}>Próxima aula</div>
          {aula ? (
            <>
              <div className={estilos.kpiValor}>
                {diaRelativo(dataDaAula, hoje)}, {formatarHora(aula.data_hora)}
              </div>
              <div className={estilos.kpiDetalhe}>
                {[
                  diaDaAula,
                  aula.duracao_min ? `${aula.duracao_min} min` : null,
                  `${formatarCreditos(aula.creditos)} crédito(s)`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </>
          ) : (
            <div className={estilos.kpiValor}>Sem aulas agendadas</div>
          )}
        </div>
        <div className={`${estilos.cartao} ${estilos.kpi}`}>
          <div className={estilos.kpiTitulo}>{nomeDoMes(hoje)}</div>
          {m ? (
            <>
              <div className={estilos.kpiValor}>
                {m.aulasRealizadas} {m.aulasRealizadas === 1 ? 'aula' : 'aulas'}
              </div>
              <div className={estilos.kpiDetalhe}>
                {m.pagamentos === 0 ? (
                  'Nenhum pagamento no mês'
                ) : (
                  <>
                    {m.pagamentos}{' '}
                    {m.pagamentos === 1 ? 'pagamento' : 'pagamentos'} ·{' '}
                    {formatarReais(m.valorRecebido)} recebidos
                    <br />
                    {m.diferenca === 0
                      ? 'Sem diferença para o nominal'
                      : `Diferença para o nominal: ${m.diferenca > 0 ? '+' : ''}${formatarReais(m.diferenca)} (${m.diferenca < 0 ? 'desconto' : 'acima do nominal'})`}
                  </>
                )}
              </div>
            </>
          ) : (
            <div className={estilos.kpiValor}>…</div>
          )}
        </div>
        <div className={`${estilos.cartao} ${estilos.kpi}`}>
          <div className={estilos.kpiTitulo}>Responsável pagador</div>
          <div className={estilos.kpiValor}>{r?.nome ?? 'Sem responsável'}</div>
          <div className={estilos.kpiDetalhe}>
            {r ? (
              <>
                {r.celular ?? 'Sem celular'}
                <br />
                {[
                  r.forma_pagamento,
                  r.dia_vencimento
                    ? `vence todo dia ${r.dia_vencimento}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Sem combinado de pagamento'}
              </>
            ) : (
              'Aluno adulto'
            )}
          </div>
        </div>
      </section>

      <div className={estilos.abas} role="tablist" aria-label="Seções da ficha">
        {ABAS.map((a) => (
          <button
            key={a.valor}
            type="button"
            role="tab"
            aria-selected={aba === a.valor}
            className={`${estilos.aba} ${aba === a.valor ? estilos.abaAtiva : ''}`}
            onClick={() => setParams({ aba: a.valor }, { replace: true })}
          >
            {a.rotulo}
          </button>
        ))}
      </div>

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
      {aba === 'dados' && <DadosAba ficha={ficha} idade={idade} />}
      {aba === 'responsavel' && (
        <ResponsavelAba
          ficha={ficha}
          irmaos={irmaos}
          onEditar={() => setJanela({ tipo: 'responsavel' })}
        />
      )}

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
        <Modal
          aberto
          onClose={fechar}
          title={ficha.ativo ? 'Desativar aluno?' : 'Reativar aluno?'}
          subtitle={ficha.nome}
          footer={
            <>
              <Button onClick={fechar}>Voltar</Button>
              <Button
                variant={ficha.ativo ? 'danger' : 'primary'}
                disabled={atualizar.isPending}
                onClick={() => void alternarAtivo()}
              >
                {ficha.ativo ? 'Desativar' : 'Reativar'}
              </Button>
            </>
          }
        >
          <Notice tone="info">
            {ficha.ativo
              ? 'O histórico e o saldo são mantidos. Os horários fixos deixam de gerar aulas novas e o aluno some da lista (aparece em "Mostrar inativos").'
              : 'O aluno volta para a lista e os horários fixos vigentes voltam a gerar aulas.'}
          </Notice>
          {erroDoAtivo && (
            <div className={estilos.erro}>
              <Notice tone="danger">{erroDoAtivo}</Notice>
            </div>
          )}
        </Modal>
      )}
    </>
  )
}
