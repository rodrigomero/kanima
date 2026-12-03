import { Plus } from 'iconoir-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAlunos } from '../../api/alunos'
import { corDoAluno } from '../../lib/cores'
import { formatarReais } from '../../lib/numeros'
import { Badge, Button, Check, ErroDeCarga, Field, SaldoBadge } from '../../ui'
import { AlunoModal } from './AlunoModal'
import estilos from './Alunos.module.css'
import { filtrarAlunos, textoDosHorarios } from './filtros'

export function Alunos() {
  const navegar = useNavigate()
  const alunos = useAlunos()
  const [busca, setBusca] = useState('')
  const [soComSaldoParaCobrar, setSoComSaldoParaCobrar] = useState(false)
  const [mostrarInativos, setMostrarInativos] = useState(false)
  const [novoAberto, setNovoAberto] = useState(false)

  const todos = alunos.data ?? []
  const lista = filtrarAlunos(todos, {
    busca,
    soComSaldoParaCobrar,
    mostrarInativos,
  })

  return (
    <>
      <header className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>Alunos</h1>
        <span className={estilos.espaco} />
        <Button
          variant="primary"
          icon={<Plus />}
          onClick={() => setNovoAberto(true)}
        >
          Novo aluno
        </Button>
      </header>

      <div className={estilos.barra}>
        <div className={estilos.busca}>
          <Field
            label="Buscar"
            type="search"
            placeholder="Aluno ou responsável"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className={estilos.filtro}>
          <Check
            checked={soComSaldoParaCobrar}
            onChange={(e) => setSoComSaldoParaCobrar(e.target.checked)}
          >
            Só com saldo para cobrar
          </Check>
        </div>
        <div className={estilos.filtro}>
          <Check
            checked={mostrarInativos}
            onChange={(e) => setMostrarInativos(e.target.checked)}
          >
            Mostrar inativos
          </Check>
        </div>
      </div>

      {alunos.isError && <ErroDeCarga oQue="os alunos" consultas={[alunos]} />}

      {!alunos.isError && (
        <div className={estilos.tabela}>
          <table className="kn-table">
            <thead>
              <tr>
                <th>Aluno</th>
                <th>Responsável pagador</th>
                <th>Horários fixos</th>
                <th className="kn-r">Valor da aula</th>
                <th className="kn-r">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {alunos.isPending && (
                <tr>
                  <td colSpan={5} className={estilos.vazio}>
                    <div className="kn-vazio-fixo">Carregando…</div>
                  </td>
                </tr>
              )}
              {!alunos.isPending && lista.length === 0 && (
                <tr>
                  <td colSpan={5} className={estilos.vazio}>
                    <div className="kn-vazio-fixo">
                      {todos.length
                        ? 'Nenhum aluno encontrado.'
                        : 'Você ainda não tem alunos. Clique em + Novo aluno para começar.'}
                    </div>
                  </td>
                </tr>
              )}
              {lista.map((a) => (
                <tr
                  key={a.id}
                  className="kn-click"
                  onClick={() => void navegar(`/alunos/${a.id}`)}
                >
                  <td>
                    <span
                      className={estilos.ponto}
                      style={{ background: `var(--aluno-${corDoAluno(a.id)})` }}
                      aria-hidden="true"
                    />
                    <Link
                      className={estilos.nome}
                      to={`/alunos/${a.id}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {a.nome}
                    </Link>
                    {!a.ativo && (
                      <span className={estilos.selo}>
                        <Badge>inativo</Badge>
                      </span>
                    )}
                    <div className={`${estilos.sub} ${estilos.recuo}`}>
                      {[a.escola, a.serie].filter(Boolean).join(' · ')}
                    </div>
                  </td>
                  <td>
                    {a.responsavel?.nome ?? '—'}
                    <div className={estilos.sub}>
                      {a.responsavel?.celular ?? ''}
                    </div>
                  </td>
                  <td>{textoDosHorarios(a.horarios)}</td>
                  <td className="kn-r">{formatarReais(a.valor_aula)}</td>
                  <td className="kn-r">
                    <SaldoBadge value={a.saldo} limit={a.limite_alerta} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {novoAberto && <AlunoModal onClose={() => setNovoAberto(false)} />}
    </>
  )
}
