import { HandCash } from 'iconoir-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAlunos } from '../../api/alunos'
import {
  usePagamentosDoPeriodo,
  useTotaisDePagamentos,
} from '../../api/pagamentos'
import { formatarDiaCurto, hojeSP, limitesDoMes } from '../../lib/datas'
import { diferencaEntre } from '../../lib/diferenca'
import { formatarCreditos, formatarReais } from '../../lib/numeros'
import { deslocarMes, rotuloDoMes } from '../../lib/periodos'
import { Badge, Button, ErroDeCarga, Field } from '../../ui'
import { PagamentoModal } from '../ficha/Modais'
import { useVerComprovante } from '../ficha/useVerComprovante'
import { CartoesDeTotais } from './CartoesDeTotais'
import { Diferenca } from './Diferenca'
import estilos from './Pagamentos.module.css'

/** Lê `?mes=AAAA-MM`; o que não for um mês válido (ou for futuro) volta para o mês atual. */
function mesDaUrl(texto: string | null, hoje: string): string {
  const candidato = `${texto ?? ''}-01`
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(texto ?? '') && candidato <= hoje
    ? candidato
    : limitesDoMes(hoje).inicio
}

export function Pagamentos() {
  const hoje = hojeSP()
  const [params, setParams] = useSearchParams()
  const mes = mesDaUrl(params.get('mes'), hoje)
  const mesAtual = limitesDoMes(hoje).inicio
  const { inicio, fim } = limitesDoMes(mes)
  const alunos = useAlunos()
  const alunoId = alunos.data?.some((a) => a.id === params.get('aluno'))
    ? (params.get('aluno') ?? '')
    : ''
  const [janelaAberta, setJanelaAberta] = useState(false)
  const verComprovante = useVerComprovante()

  const totais = useTotaisDePagamentos(inicio, fim, alunoId)
  const pagamentos = usePagamentosDoPeriodo(inicio, fim, alunoId)
  const nomes = new Map((alunos.data ?? []).map((a) => [a.id, a.nome]))
  const linhas = pagamentos.data ?? []
  const validos = pagamentos.data
    ? pagamentos.data.filter((l) => !l.estornado).length
    : null

  function mudar(novo: { mes?: string; aluno?: string }) {
    const proximo = new URLSearchParams(params)
    const m = novo.mes ?? mes
    const a = novo.aluno ?? alunoId
    if (m === mesAtual) proximo.delete('mes')
    else proximo.set('mes', m.slice(0, 7))
    if (a) proximo.set('aluno', a)
    else proximo.delete('aluno')
    setParams(proximo, { replace: true })
  }

  const opcoesDeAluno = [
    { value: '', label: 'Todos os alunos' },
    ...(alunos.data ?? []).map((a) => ({ value: a.id, label: a.nome })),
  ]
  const erro = totais.isError || pagamentos.isError || alunos.isError

  return (
    <>
      <header className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>Pagamentos</h1>
        <span className={estilos.espaco} />
        <Button
          variant="primary"
          icon={<HandCash />}
          onClick={() => setJanelaAberta(true)}
          disabled={!alunos.data}
        >
          Registrar pagamento
        </Button>
      </header>

      <div className={estilos.barra}>
        <div className={estilos.mes} role="group" aria-label="Mês">
          <Button
            size="sm"
            onClick={() => mudar({ mes: deslocarMes(mes, -1) })}
          >
            Mês anterior
          </Button>
          <span className={estilos.nomeDoMes} aria-live="polite">
            {rotuloDoMes(mes)}
          </span>
          <Button
            size="sm"
            onClick={() => mudar({ mes: deslocarMes(mes, 1) })}
            disabled={mes >= mesAtual}
          >
            Próximo mês
          </Button>
        </div>
        <div className={estilos.aluno}>
          <Field
            as="select"
            label="Aluno"
            value={alunoId}
            options={opcoesDeAluno}
            onChange={(e) => mudar({ aluno: e.target.value })}
          />
        </div>
      </div>

      {erro && (
        <ErroDeCarga
          oQue="os pagamentos"
          consultas={[totais, pagamentos, alunos]}
        />
      )}

      {!erro && (
        <>
          <CartoesDeTotais totais={totais.data} quantidade={validos} />

          <div className={estilos.tabela}>
            <table className="kn-table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Aluno</th>
                  <th>Descrição</th>
                  <th className="kn-r">Créditos</th>
                  <th className="kn-r">Valor pago</th>
                  <th className="kn-r">Esperado</th>
                  <th className="kn-r">Diferença</th>
                  <th>Comprovante</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {pagamentos.isPending && (
                  <tr>
                    <td colSpan={9} className={estilos.vazio}>
                      <div className="kn-vazio-fixo">Carregando…</div>
                    </td>
                  </tr>
                )}
                {!pagamentos.isPending && linhas.length === 0 && (
                  <tr>
                    <td colSpan={9} className={estilos.vazio}>
                      <div className="kn-vazio-fixo">
                        Nenhum pagamento em {rotuloDoMes(mes)}
                        {alunoId ? ' para este aluno' : ''}.
                      </div>
                    </td>
                  </tr>
                )}
                {linhas.map((l) => {
                  const nome = nomes.get(l.aluno_id) ?? '—'
                  const pago = l.valor_pago
                  const esperado = l.valor_esperado
                  const contaNosTotais =
                    !l.estornado && pago !== null && esperado !== null
                  return (
                    <tr key={l.id}>
                      <td>{formatarDiaCurto(l.data)}</td>
                      <td>
                        <Link
                          className={estilos.nome}
                          to={`/alunos/${l.aluno_id}?aba=extrato`}
                        >
                          {nome}
                        </Link>
                      </td>
                      <td>
                        <span
                          className={
                            l.estornado ? estilos.estornado : undefined
                          }
                        >
                          {l.descricao}
                        </span>
                      </td>
                      <td className="kn-r">+{formatarCreditos(l.creditos)}</td>
                      <td className="kn-r">
                        {l.valor_pago !== null
                          ? formatarReais(l.valor_pago)
                          : '—'}
                      </td>
                      <td className="kn-r">
                        {contaNosTotais ? formatarReais(esperado) : '—'}
                      </td>
                      <td className="kn-r">
                        {contaNosTotais ? (
                          <Diferenca valor={diferencaEntre(pago, esperado)} />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {l.comprovante_url ? (
                          <button
                            type="button"
                            className={estilos.linkBotao}
                            onClick={() =>
                              void verComprovante(l.comprovante_url ?? '')
                            }
                          >
                            Ver
                            <span className={estilos.oculto}>
                              {' '}
                              comprovante de {nome}
                            </span>
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {l.estornado ? (
                          <Badge tone="neutral">Estornado</Badge>
                        ) : (
                          <Badge tone="ok">Recebido</Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className={estilos.nota}>
            Pagamentos estornados aparecem na lista, mas não entram nos totais.
          </div>
        </>
      )}

      {janelaAberta && alunos.data && (
        <PagamentoModal
          alunos={alunos.data.filter((a) => a.ativo)}
          onClose={() => setJanelaAberta(false)}
        />
      )}
    </>
  )
}
