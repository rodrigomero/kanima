import { Bell, CheckCircle, Xmark } from 'iconoir-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { AlunoDaLista } from '../api/alunos'
import { useNotificacoes } from '../api/notificacoes'
import { dataDoInstante } from '../lib/datas'
import { JanelasDeAula, type JanelaDeAula } from '../telas/agenda/JanelasDeAula'
import { PagamentoModal } from '../telas/ficha/Modais'
import {
  LinhaAniversario,
  LinhaSaldo,
  LinhaSemRegistro,
} from '../telas/notificacoes/Linhas'
import { ErroDeCarga } from '../ui'
import estilos from './SinoDeNotificacoes.module.css'

type IdDaAba = 'semRegistro' | 'saldos' | 'aniversarios'

function rotuloDoSino(total: number) {
  if (total === 0) return 'Notificações, nenhuma pendência'
  return `Notificações, ${total} ${total === 1 ? 'pendência' : 'pendências'}`
}

function TudoEmDia({ texto }: { texto: string }) {
  return (
    <div className={estilos.tudoEmDia} role="status">
      <CheckCircle className={estilos.iconeTudoEmDia} aria-hidden />
      <b>Tudo em dia!</b>
      <span>{texto}</span>
    </div>
  )
}

/** Sino do topo: abre um balão com as ações necessárias (pendências). */
export function SinoDeNotificacoes() {
  const n = useNotificacoes()
  const navegar = useNavigate()
  const local = useLocation()
  const [aberto, setAberto] = useState(false)
  const [abaEscolhida, setAbaEscolhida] = useState<IdDaAba | null>(null)
  const [janela, setJanela] = useState<JanelaDeAula | null>(null)
  const [pagando, setPagando] = useState<AlunoDaLista | null>(null)
  const [rotaAnterior, setRotaAnterior] = useState(local.key)
  const raiz = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const balao = useRef<HTMLDivElement>(null)

  // Mudou de rota: fecha o balão.
  if (rotaAnterior !== local.key) {
    setRotaAnterior(local.key)
    setAberto(false)
  }

  // Ao abrir, o foco vai para o balão.
  useEffect(() => {
    if (aberto) balao.current?.focus()
  }, [aberto])

  // Esc fecha (devolvendo o foco ao sino); clique fora fecha.
  useEffect(() => {
    if (!aberto) return
    function aoTeclar(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      setAberto(false)
      botao.current?.focus()
    }
    function aoClicar(e: MouseEvent) {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false)
    }
    document.addEventListener('keydown', aoTeclar)
    document.addEventListener('mousedown', aoClicar)
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.removeEventListener('mousedown', aoClicar)
    }
  }, [aberto])

  const nomes = new Map(n.alunos.map((a) => [a.id, a.nome]))

  function abrirJanela(j: JanelaDeAula) {
    setJanela(j)
    setAberto(false)
  }
  function pagar(aluno: AlunoDaLista) {
    setPagando(aluno)
    setAberto(false)
  }
  function ir(destino: string) {
    setAberto(false)
    void navegar(destino)
  }

  const abas: {
    id: IdDaAba
    rotulo: string
    vazio: string
    itens: ReactNode[]
  }[] = [
    {
      id: 'semRegistro',
      rotulo: 'Sem registro',
      vazio: 'Todas as aulas que já passaram estão registradas.',
      itens: n.semRegistro.map((a) => (
        <LinhaSemRegistro
          key={`aula-${a.id}`}
          aula={a}
          nome={nomes.get(a.aluno_id) ?? 'Aluno'}
          onAbrir={abrirJanela}
          onVerNaAgenda={() => ir(`/agenda?dia=${dataDoInstante(a.data_hora)}`)}
        />
      )),
    },
    {
      id: 'saldos',
      rotulo: 'Saldo',
      vazio: 'Nenhum aluno com saldo para cobrar.',
      itens: n.saldos.map((s) => (
        <LinhaSaldo
          key={`saldo-${s.aluno.id}`}
          item={s}
          onPagar={pagar}
          onVerExtrato={() => ir(`/alunos/${s.aluno.id}?aba=extrato`)}
        />
      )),
    },
    {
      id: 'aniversarios',
      rotulo: 'Aniversários',
      vazio: 'Nenhum aniversário chegando.',
      itens: n.aniversarios.map((a) => (
        <LinhaAniversario
          key={`aniversario-${a.aluno.id}`}
          item={a}
          onDispensar={() => n.dispensarAniversario(a)}
          onVerFicha={() => ir(`/alunos/${a.aluno.id}`)}
        />
      )),
    },
  ]
  const aba =
    abaEscolhida ?? abas.find((a) => a.itens.length > 0)?.id ?? 'semRegistro'
  const abaAtual = abas.find((a) => a.id === aba) ?? abas[0]!

  function alternar() {
    if (aberto) {
      setAberto(false)
      return
    }
    setAbaEscolhida(null)
    setAberto(true)
  }

  return (
    <>
      <div className={estilos.raiz} ref={raiz}>
        <button
          ref={botao}
          type="button"
          className={estilos.sino}
          aria-label={rotuloDoSino(n.total)}
          aria-haspopup="dialog"
          aria-expanded={aberto}
          onClick={alternar}
        >
          <Bell aria-hidden />
          {n.total > 0 && (
            <span className={estilos.contador} aria-hidden>
              {n.total}
            </span>
          )}
        </button>
        {aberto && (
          <div
            ref={balao}
            className={estilos.balao}
            role="dialog"
            aria-label="Notificações"
            tabIndex={-1}
          >
            <div className={estilos.cabecalho}>
              <h2 className={estilos.titulo}>Notificações</h2>
              <button
                type="button"
                className={estilos.fechar}
                aria-label="Fechar notificações"
                onClick={() => {
                  setAberto(false)
                  botao.current?.focus()
                }}
              >
                <Xmark aria-hidden />
              </button>
            </div>
            {n.erro ? (
              <ErroDeCarga oQue="as notificações" consultas={n.consultas} />
            ) : n.carregando ? (
              <div className={estilos.carregando}>Carregando…</div>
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
                      id={`sino-aba-${a.id}`}
                      aria-selected={a.id === aba}
                      aria-controls="sino-painel"
                      className={a.id === aba ? estilos.abaLigada : undefined}
                      onClick={() => setAbaEscolhida(a.id)}
                    >
                      {a.rotulo}
                      <span className={estilos.contagem}>{a.itens.length}</span>
                    </button>
                  ))}
                </div>
                <div
                  id="sino-painel"
                  role="tabpanel"
                  aria-labelledby={`sino-aba-${aba}`}
                  tabIndex={0}
                  className={estilos.acoes}
                >
                  {abaAtual.itens.length === 0 ? (
                    <TudoEmDia texto={abaAtual.vazio} />
                  ) : (
                    abaAtual.itens
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {janela && (
        <JanelasDeAula
          janela={janela}
          onClose={() => setJanela(null)}
          onAbrir={setJanela}
        />
      )}
      {pagando && (
        <PagamentoModal aluno={pagando} onClose={() => setPagando(null)} />
      )}
    </>
  )
}
