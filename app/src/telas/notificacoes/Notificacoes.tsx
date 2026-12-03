import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import type { AlunoDaLista } from '../../api/alunos'
import { useNotificacoes } from '../../api/notificacoes'
import { dataDoInstante } from '../../lib/datas'
import { Badge, ErroDeCarga, Notice } from '../../ui'
import { JanelasDeAula, type JanelaDeAula } from '../agenda/JanelasDeAula'
import { PagamentoModal } from '../ficha/Modais'
import { LinhaAniversario, LinhaSaldo, LinhaSemRegistro } from './Linhas'
import estilos from './Notificacoes.module.css'

function Grupo({
  titulo,
  contagem,
  tom,
  vazio,
  children,
}: {
  titulo: string
  contagem: number
  tom: 'warn' | 'info'
  vazio: string
  children: ReactNode
}) {
  return (
    <section className={estilos.grupo} aria-label={titulo}>
      <h2>
        {titulo} {contagem > 0 && <Badge tone={tom}>{contagem}</Badge>}
      </h2>
      {contagem === 0 ? (
        <Notice tone="info">{vazio}</Notice>
      ) : (
        <div className={estilos.lista}>{children}</div>
      )}
    </section>
  )
}

export function Notificacoes() {
  const navegar = useNavigate()
  const n = useNotificacoes()
  const [janela, setJanela] = useState<JanelaDeAula | null>(null)
  const [pagando, setPagando] = useState<AlunoDaLista | null>(null)
  const nomes = new Map(n.alunos.map((a) => [a.id, a.nome]))

  return (
    <>
      <h1 className={estilos.titulo}>Notificações</h1>
      <div className={estilos.sub}>
        Ações necessárias. Cada item some sozinho quando você resolve.
      </div>

      {n.erro ? (
        <ErroDeCarga oQue="as notificações" consultas={n.consultas} />
      ) : n.carregando ? (
        <div className={estilos.sub}>Carregando…</div>
      ) : (
        <div className={estilos.grupos}>
          <Grupo
            titulo="Aulas aguardando registro"
            contagem={n.semRegistro.length}
            tom="warn"
            vazio="Nenhuma aula aguardando registro."
          >
            {n.semRegistro.map((a) => (
              <LinhaSemRegistro
                key={a.id}
                aula={a}
                nome={nomes.get(a.aluno_id) ?? 'Aluno'}
                completo
                onAbrir={setJanela}
                onVerNaAgenda={() =>
                  void navegar(`/agenda?dia=${dataDoInstante(a.data_hora)}`)
                }
              />
            ))}
          </Grupo>

          <Grupo
            titulo="Saldo para cobrar"
            contagem={n.saldos.length}
            tom="warn"
            vazio="Todos os alunos com saldo em dia."
          >
            {n.saldos.map((s) => (
              <LinhaSaldo
                key={s.aluno.id}
                item={s}
                completo
                onPagar={setPagando}
                onVerExtrato={() =>
                  void navegar(`/alunos/${s.aluno.id}?aba=extrato`)
                }
              />
            ))}
          </Grupo>

          <Grupo
            titulo="Aniversários"
            contagem={n.aniversarios.length}
            tom="info"
            vazio="Nenhum aniversário nos próximos 7 dias."
          >
            {n.aniversarios.map((a) => (
              <LinhaAniversario
                key={a.aluno.id}
                item={a}
                completo
                onDispensar={() => n.dispensarAniversario(a)}
                onVerFicha={() => void navegar(`/alunos/${a.aluno.id}`)}
              />
            ))}
          </Grupo>
        </div>
      )}

      <JanelasDeAula
        janela={janela}
        onClose={() => setJanela(null)}
        onAbrir={setJanela}
      />
      {pagando && (
        <PagamentoModal aluno={pagando} onClose={() => setPagando(null)} />
      )}
    </>
  )
}
