import { Plus } from 'iconoir-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAlunos } from '../../api/alunos'
import {
  gerarAulasAgendadas,
  useAulasAgendadasDosHorarios,
  useHorarios,
  type HorarioDaLista,
} from '../../api/horarios'
import { useQueryClient } from '@tanstack/react-query'
import { corDoAluno } from '../../lib/cores'
import { formatarData, hojeSP } from '../../lib/datas'
import { formatarCreditos } from '../../lib/numeros'
import {
  AulaChip,
  Badge,
  Button,
  Check,
  ErroDeCarga,
  Field,
  Notice,
} from '../../ui'
import { EncerrarModal } from './EncerrarModal'
import { HorarioModal } from './HorarioModal'
import estilos from './Horarios.module.css'
import {
  contarDepoisDe,
  contarFuturas,
  faixaDeHorario,
  nomeDoDia,
} from './regras'

type Janela =
  | { tipo: 'novo' }
  | { tipo: 'editar'; horario: HorarioDaLista }
  | { tipo: 'encerrar'; horario: HorarioDaLista }

const DIAS_DA_GRADE = [1, 2, 3, 4, 5, 6]

export function Horarios() {
  const [params, setParams] = useSearchParams()
  const cliente = useQueryClient()
  const alunos = useAlunos()
  const horarios = useHorarios()
  const agendadas = useAulasAgendadasDosHorarios()
  const [mostrarEncerrados, setMostrarEncerrados] = useState(false)
  const [janela, setJanela] = useState<Janela | null>(null)
  const [semAluno, setSemAluno] = useState(false)
  const geracaoFeita = useRef(false)
  const hoje = hojeSP()

  // Ao abrir a tela, completa as aulas das próximas 4 semanas (uma vez por abertura).
  useEffect(() => {
    if (geracaoFeita.current) return
    geracaoFeita.current = true
    void gerarAulasAgendadas()
      .then(() => cliente.invalidateQueries({ queryKey: ['horarios'] }))
      .catch(() => undefined)
  }, [cliente])

  const alunosAtivos = (alunos.data ?? []).filter((a) => a.ativo)
  const pedido = params.get('aluno') ?? ''
  const alunoFiltro = alunosAtivos.some((a) => a.id === pedido) ? pedido : ''

  const encerrado = (h: HorarioDaLista) =>
    h.vigente_ate !== null && h.vigente_ate < hoje
  const lista = (horarios.data ?? [])
    .filter(
      (h) =>
        h.aluno.ativo &&
        (mostrarEncerrados || !encerrado(h)) &&
        (!alunoFiltro || h.aluno_id === alunoFiltro),
    )
    .sort(
      (a, b) =>
        (a.dia_semana || 7) - (b.dia_semana || 7) ||
        a.hora_inicio.localeCompare(b.hora_inicio),
    )
  const diasDaGrade = lista.some((h) => h.dia_semana === 0)
    ? [...DIAS_DA_GRADE, 0]
    : DIAS_DA_GRADE
  const aulas = agendadas.data ?? []
  const futuras = (id: string) => contarFuturas(aulas, id, new Date())

  function escolherAluno(id: string) {
    const proximos = new URLSearchParams(params)
    if (id) proximos.set('aluno', id)
    else proximos.delete('aluno')
    setParams(proximos, { replace: true })
  }

  function abrirNovo() {
    if (alunosAtivos.length === 0) {
      setSemAluno(true)
      return
    }
    setSemAluno(false)
    setJanela({ tipo: 'novo' })
  }

  const erro = horarios.isError || alunos.isError

  return (
    <>
      <header className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>Horários fixos</h1>
        <span className={estilos.espaco} />
        <Button variant="primary" icon={<Plus />} onClick={abrirNovo}>
          Novo horário
        </Button>
      </header>
      <div className={estilos.sub}>
        A <b>semana-modelo</b> de cada aluno. A agenda gera as aulas das
        próximas 4 semanas a partir daqui.
      </div>

      {semAluno && (
        <div className={estilos.sub}>
          <Notice tone="warn">
            Cadastre um aluno primeiro para criar um horário.
          </Notice>
        </div>
      )}

      <div className={estilos.barra}>
        <div className={estilos.filtroAluno}>
          <Field
            as="select"
            label="Aluno"
            value={alunoFiltro}
            onChange={(e) => escolherAluno(e.target.value)}
            options={[
              { value: '', label: 'Todos os alunos' },
              ...alunosAtivos.map((a) => ({ value: a.id, label: a.nome })),
            ]}
          />
        </div>
        <div className={estilos.filtro}>
          <Check
            checked={mostrarEncerrados}
            onChange={(e) => setMostrarEncerrados(e.target.checked)}
          >
            Mostrar encerrados
          </Check>
        </div>
      </div>

      {erro && (
        <ErroDeCarga oQue="os horários" consultas={[horarios, alunos]} />
      )}

      {!erro && (
        <>
          <section
            aria-label="Semana-modelo"
            className={estilos.semana}
            style={{ '--colunas': diasDaGrade.length } as React.CSSProperties}
          >
            {diasDaGrade.map((dia) => {
              const doDia = lista.filter((h) => h.dia_semana === dia)
              return (
                <div key={dia} className={estilos.dia}>
                  <div className={estilos.diaTitulo}>{nomeDoDia(dia)}</div>
                  {doDia.map((h) => (
                    <AulaChip
                      key={h.id}
                      time={faixaDeHorario(h.hora_inicio, h.duracao_min)}
                      name={h.aluno.nome}
                      detail={`${formatarCreditos(h.creditos)} cr.`}
                      color={corDoAluno(h.aluno_id)}
                      status={encerrado(h) ? 'cancelada' : 'agendada'}
                      onClick={() =>
                        encerrado(h)
                          ? undefined
                          : setJanela({ tipo: 'editar', horario: h })
                      }
                    />
                  ))}
                  {doDia.length === 0 && (
                    <div className={estilos.semHorarios}>Sem horários</div>
                  )}
                </div>
              )
            })}
          </section>

          <div className={estilos.tabela}>
            <table className="kn-table">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>Dia</th>
                  <th>Horário</th>
                  <th>Duração</th>
                  <th className="kn-r">Créditos</th>
                  <th>Vigência</th>
                  <th className="kn-r">Aulas futuras</th>
                  <th>
                    <span className="kn-sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {(horarios.isPending || alunos.isPending) && (
                  <tr>
                    <td colSpan={8} className={estilos.vazio}>
                      <div className="kn-vazio-fixo">Carregando…</div>
                    </td>
                  </tr>
                )}
                {!horarios.isPending &&
                  !alunos.isPending &&
                  lista.length === 0 && (
                    <tr>
                      <td colSpan={8} className={estilos.vazio}>
                        <div className="kn-vazio-fixo">
                          Nenhum horário fixo. Crie o primeiro com "Novo
                          horário".
                        </div>
                      </td>
                    </tr>
                  )}
                {lista.map((h) => (
                  <tr
                    key={h.id}
                    className={encerrado(h) ? estilos.encerrado : undefined}
                  >
                    <td>
                      <span
                        className={estilos.ponto}
                        style={{
                          background: `var(--aluno-${corDoAluno(h.aluno_id)})`,
                        }}
                        aria-hidden="true"
                      />
                      <b>{h.aluno.nome}</b>
                    </td>
                    <td>{nomeDoDia(h.dia_semana)}</td>
                    <td>{h.hora_inicio.slice(0, 5)}</td>
                    <td>{h.duracao_min} min</td>
                    <td className="kn-r">{formatarCreditos(h.creditos)}</td>
                    <td>
                      desde {formatarData(h.vigente_de)}
                      {h.vigente_ate && (
                        <>
                          <br />
                          até {formatarData(h.vigente_ate)}{' '}
                          {encerrado(h) && <Badge>encerrado</Badge>}
                        </>
                      )}
                    </td>
                    <td className="kn-r">{futuras(h.id)}</td>
                    <td className={`kn-r ${estilos.acoes}`}>
                      {!encerrado(h) && (
                        <>
                          <Button
                            size="sm"
                            onClick={() =>
                              setJanela({ tipo: 'editar', horario: h })
                            }
                            aria-label={`Editar horário de ${h.aluno.nome} (${nomeDoDia(h.dia_semana)} ${h.hora_inicio.slice(0, 5)})`}
                          >
                            Editar
                          </Button>{' '}
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() =>
                              setJanela({ tipo: 'encerrar', horario: h })
                            }
                            aria-label={`Encerrar horário de ${h.aluno.nome} (${nomeDoDia(h.dia_semana)} ${h.hora_inicio.slice(0, 5)})`}
                          >
                            Encerrar
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {janela?.tipo === 'novo' && (
        <HorarioModal
          alunosAtivos={alunosAtivos}
          todosOsHorarios={horarios.data ?? []}
          alunoInicial={alunoFiltro || undefined}
          aulasFuturas={0}
          onClose={() => setJanela(null)}
        />
      )}
      {janela?.tipo === 'editar' && (
        <HorarioModal
          horario={janela.horario}
          alunosAtivos={alunosAtivos}
          todosOsHorarios={horarios.data ?? []}
          aulasFuturas={futuras(janela.horario.id)}
          onClose={() => setJanela(null)}
        />
      )}
      {janela?.tipo === 'encerrar' && (
        <EncerrarModal
          horario={janela.horario}
          contarCanceladas={(ultima) =>
            contarDepoisDe(aulas, janela.horario.id, ultima, (i) =>
              hojeSP(new Date(i)),
            )
          }
          onClose={() => setJanela(null)}
        />
      )}
    </>
  )
}
