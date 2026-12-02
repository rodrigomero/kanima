import { useState } from 'react'
import {
  urlDoComprovante,
  useExtrato,
  type LinhaDoExtrato,
} from '../../api/ficha'
import { formatarDiaCurto } from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { formatarCreditos, formatarReais } from '../../lib/numeros'
import { Badge, Button, Notice, useToast } from '../../ui'
import {
  FILTROS_DO_EXTRATO,
  podeEstornar,
  ROTULO_DO_TIPO,
  TOM_DO_TIPO,
  type FiltroDoExtrato,
} from './extrato'
import estilos from './Ficha.module.css'

export interface ExtratoAbaProps {
  alunoId: string
  onAjuste: () => void
  onEstornar: (lancamento: LinhaDoExtrato) => void
}

export function ExtratoAba({ alunoId, onAjuste, onEstornar }: ExtratoAbaProps) {
  const toast = useToast()
  const [filtro, setFiltro] = useState<FiltroDoExtrato>('tudo')
  const extrato = useExtrato(alunoId, filtro)
  const linhas = extrato.data?.pages.flat() ?? []

  async function verComprovante(caminho: string) {
    // Abre a aba já no clique (senão o navegador bloqueia) e preenche depois.
    const aba = window.open('about:blank', '_blank')
    if (aba) aba.opener = null
    try {
      const url = await urlDoComprovante(caminho)
      if (aba) aba.location.href = url
      else window.location.assign(url)
    } catch (e) {
      aba?.close()
      toast.mostrar(mensagemDeErro(e))
    }
  }

  return (
    <section
      className="kn-card"
      role="tabpanel"
      aria-label="Extrato de créditos"
    >
      <div className={estilos.barraDoExtrato}>
        <div
          className={estilos.filtros}
          role="group"
          aria-label="Filtrar por tipo"
        >
          {FILTROS_DO_EXTRATO.map((f) => (
            <button
              key={f.valor}
              type="button"
              className={`${estilos.filtro} ${filtro === f.valor ? estilos.filtroAtivo : ''}`}
              aria-pressed={filtro === f.valor}
              onClick={() => setFiltro(f.valor)}
            >
              {f.rotulo}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={onAjuste}>
          Ajuste manual
        </Button>
      </div>

      {extrato.isError && (
        <Notice tone="danger">
          Não foi possível carregar o extrato. Tente de novo.
        </Notice>
      )}

      {!extrato.isError && (
        <div className={estilos.rolagem}>
          <table className="kn-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Descrição</th>
                <th className="kn-r">Créditos</th>
                <th className="kn-r">Valor pago</th>
                <th className="kn-r">Saldo após</th>
                <th>
                  <span className={estilos.oculto}>Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {extrato.isPending && (
                <tr>
                  <td colSpan={7} className={estilos.vazio}>
                    Carregando…
                  </td>
                </tr>
              )}
              {!extrato.isPending && linhas.length === 0 && (
                <tr>
                  <td colSpan={7} className={estilos.vazio}>
                    Nenhum lançamento por aqui.
                  </td>
                </tr>
              )}
              {linhas.map((l) => (
                <tr key={l.id}>
                  <td>{formatarDiaCurto(l.data)}</td>
                  <td>
                    <Badge tone={TOM_DO_TIPO[l.tipo]}>
                      {ROTULO_DO_TIPO[l.tipo]}
                    </Badge>
                  </td>
                  <td>
                    <span
                      className={l.estornado ? estilos.estornado : undefined}
                    >
                      {l.descricao}
                    </span>
                    {l.estornado && (
                      <>
                        {' '}
                        <Badge>estornado</Badge>
                      </>
                    )}
                    {l.comprovante_url && (
                      <div className={estilos.sub}>
                        Comprovante anexado ·{' '}
                        <button
                          type="button"
                          className={estilos.linkBotao}
                          onClick={() =>
                            void verComprovante(l.comprovante_url ?? '')
                          }
                        >
                          Ver comprovante
                        </button>
                      </div>
                    )}
                  </td>
                  <td
                    className={`kn-r ${l.creditos > 0 ? estilos.mais : estilos.menos}`}
                  >
                    {l.creditos > 0 ? '+' : ''}
                    {formatarCreditos(l.creditos)}
                  </td>
                  <td className="kn-r">
                    {l.valor_pago !== null ? formatarReais(l.valor_pago) : ''}
                  </td>
                  <td className="kn-r">
                    <b>{formatarCreditos(l.saldo_apos ?? 0)}</b>
                  </td>
                  <td className="kn-r">
                    {podeEstornar(l) && (
                      <Button size="sm" onClick={() => onEstornar(l)}>
                        Estornar
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className={estilos.rodapeDoExtrato}>
        <div className={estilos.nota}>
          Lançamentos nunca são editados nem apagados. Correções geram um
          estorno ou ajuste.
        </div>
        {extrato.hasNextPage && (
          <Button
            size="sm"
            onClick={() => void extrato.fetchNextPage()}
            disabled={extrato.isFetchingNextPage}
          >
            Ver lançamentos anteriores
          </Button>
        )}
      </div>
    </section>
  )
}
