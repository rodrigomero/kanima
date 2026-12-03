import { useState } from 'react'
import { Link } from 'react-router'
import { useReceitaMensal, useRelatorioDiferenca } from '../../api/pagamentos'
import { ehData, formatarData, hojeSP } from '../../lib/datas'
import { rotuloDoMes } from '../../lib/periodos'
import {
  ATALHOS_DE_PERIODO,
  atalhoDoPeriodo,
  periodoDoAtalho,
  type Periodo,
} from '../../lib/periodos'
import { formatarCreditos, formatarReais, somarReais } from '../../lib/numeros'
import { ErroDeCarga, Field, Notice } from '../../ui'
import { Diferenca } from '../pagamentos/Diferenca'
import estilos from './Relatorios.module.css'

export function Relatorios() {
  const hoje = hojeSP()
  const [periodo, setPeriodo] = useState<Periodo>(() =>
    periodoDoAtalho('este-mes', hoje),
  )
  const atalho = atalhoDoPeriodo(periodo, hoje)
  const datasValidas = ehData(periodo.inicio) && ehData(periodo.fim)
  const invertido = datasValidas && periodo.inicio > periodo.fim
  const consultar = datasValidas && !invertido
  const inicio = consultar ? periodo.inicio : null
  const fim = consultar ? periodo.fim : null

  const diferenca = useRelatorioDiferenca(inicio, fim)
  const receita = useReceitaMensal(inicio, fim)

  const alunos = diferenca.data ?? []
  const totalPagamentos = alunos.reduce((n, l) => n + l.pagamentos, 0)
  // Somas de dinheiro e de créditos sempre em centésimos inteiros.
  const totalCreditos = somarReais(...alunos.map((l) => Number(l.creditos)))
  const totalRecebido = somarReais(
    ...alunos.map((l) => Number(l.valor_recebido)),
  )
  const totalEsperado = somarReais(
    ...alunos.map((l) => Number(l.valor_esperado)),
  )
  const totalDiferenca = somarReais(...alunos.map((l) => Number(l.diferenca)))

  const meses = receita.data ?? []
  const erro = diferenca.isError || receita.isError

  return (
    <>
      <header className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>Relatórios</h1>
      </header>

      <div className={estilos.barra}>
        <div className={estilos.atalhos} role="group" aria-label="Período">
          {ATALHOS_DE_PERIODO.map((a) => (
            <button
              key={a.valor}
              type="button"
              className={`${estilos.atalho} ${atalho === a.valor ? estilos.atalhoAtivo : ''}`}
              aria-pressed={atalho === a.valor}
              onClick={() => setPeriodo(periodoDoAtalho(a.valor, hoje))}
            >
              {a.rotulo}
            </button>
          ))}
        </div>
        <div className={estilos.datas}>
          <div className={estilos.data}>
            <Field
              label="De"
              type="date"
              value={periodo.inicio}
              onChange={(e) =>
                setPeriodo({ ...periodo, inicio: e.target.value })
              }
            />
          </div>
          <div className={estilos.data}>
            <Field
              label="Até"
              type="date"
              value={periodo.fim}
              onChange={(e) => setPeriodo({ ...periodo, fim: e.target.value })}
            />
          </div>
        </div>
      </div>

      {consultar && (
        <p className={estilos.periodo}>
          Pagamentos de {formatarData(periodo.inicio)} a{' '}
          {formatarData(periodo.fim)}. Pagamentos estornados não entram.
        </p>
      )}
      {!datasValidas && (
        <Notice tone="info">Informe as duas datas do período.</Notice>
      )}
      {invertido && (
        <Notice tone="danger">
          A data inicial não pode ser depois da data final.
        </Notice>
      )}
      {erro && (
        <ErroDeCarga oQue="os relatórios" consultas={[diferenca, receita]} />
      )}

      {consultar && !erro && (
        <>
          <h2 className={estilos.secao}>Diferença por aluno</h2>
          <p className={estilos.explicacao}>
            Quanto você recebeu a mais ou a menos do que o valor nominal das
            aulas pagas.
          </p>
          <div className={estilos.tabela}>
            <table className="kn-table">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th className="kn-r">Pagamentos</th>
                  <th className="kn-r">Créditos</th>
                  <th className="kn-r">Recebido</th>
                  <th className="kn-r">Esperado</th>
                  <th className="kn-r">Diferença</th>
                </tr>
              </thead>
              <tbody>
                {diferenca.isPending && (
                  <tr>
                    <td colSpan={6} className={estilos.vazio}>
                      <div className="kn-vazio-fixo">Carregando…</div>
                    </td>
                  </tr>
                )}
                {!diferenca.isPending && alunos.length === 0 && (
                  <tr>
                    <td colSpan={6} className={estilos.vazio}>
                      <div className="kn-vazio-fixo">
                        Nenhum pagamento neste período.
                      </div>
                    </td>
                  </tr>
                )}
                {alunos.map((l) => (
                  <tr key={l.aluno_id}>
                    <td>
                      <Link
                        className={estilos.nome}
                        to={`/alunos/${l.aluno_id}?aba=extrato`}
                      >
                        {l.aluno_nome}
                      </Link>
                    </td>
                    <td className="kn-r">{l.pagamentos}</td>
                    <td className="kn-r">
                      {formatarCreditos(Number(l.creditos))}
                    </td>
                    <td className="kn-r">
                      {formatarReais(Number(l.valor_recebido))}
                    </td>
                    <td className="kn-r">
                      {formatarReais(Number(l.valor_esperado))}
                    </td>
                    <td className="kn-r">
                      <Diferenca valor={Number(l.diferenca)} />
                    </td>
                  </tr>
                ))}
                {alunos.length > 0 && (
                  <tr className={estilos.total}>
                    <td>Total</td>
                    <td className="kn-r">{totalPagamentos}</td>
                    <td className="kn-r">{formatarCreditos(totalCreditos)}</td>
                    <td className="kn-r">{formatarReais(totalRecebido)}</td>
                    <td className="kn-r">{formatarReais(totalEsperado)}</td>
                    <td className="kn-r">
                      <Diferenca valor={totalDiferenca} />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <h2 className={estilos.secao}>Receita por mês</h2>
          <p className={estilos.explicacao}>
            Receita real (recebida) ao lado da receita esperada pelo valor
            nominal.
          </p>
          <div className={estilos.tabela}>
            <table className="kn-table">
              <thead>
                <tr>
                  <th>Mês</th>
                  <th className="kn-r">Recebido</th>
                  <th className="kn-r">Esperado</th>
                  <th className="kn-r">Diferença</th>
                </tr>
              </thead>
              <tbody>
                {receita.isPending && (
                  <tr>
                    <td colSpan={4} className={estilos.vazio}>
                      <div className="kn-vazio-fixo">Carregando…</div>
                    </td>
                  </tr>
                )}
                {!receita.isPending && meses.length === 0 && (
                  <tr>
                    <td colSpan={4} className={estilos.vazio}>
                      <div className="kn-vazio-fixo">
                        Nenhum pagamento neste período.
                      </div>
                    </td>
                  </tr>
                )}
                {meses.map((m) => (
                  <tr key={m.mes}>
                    <td>{rotuloDoMes(m.mes)}</td>
                    <td className="kn-r">
                      {formatarReais(Number(m.valor_recebido))}
                    </td>
                    <td className="kn-r">
                      {formatarReais(Number(m.valor_esperado))}
                    </td>
                    <td className="kn-r">
                      <Diferenca valor={Number(m.diferenca)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}
