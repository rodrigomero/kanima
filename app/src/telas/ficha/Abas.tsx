import { Link } from 'react-router'
import type { FichaDoAluno } from '../../api/ficha'
import { formatarData } from '../../lib/datas'
import { formatarCreditos } from '../../lib/numeros'
import { Badge } from '../../ui'
import estilos from './Ficha.module.css'

const DIAS = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
]

function Painel({
  nome,
  children,
}: {
  nome: string
  children: React.ReactNode
}) {
  return (
    <section className="kn-card" role="tabpanel" aria-label={nome}>
      {children}
    </section>
  )
}

export function HorariosAba({
  ficha,
  hoje,
}: {
  ficha: FichaDoAluno
  hoje: string
}) {
  const horarios = [...ficha.horarios].sort(
    (a, b) =>
      a.dia_semana - b.dia_semana || a.hora_inicio.localeCompare(b.hora_inicio),
  )
  return (
    <Painel nome="Horários fixos">
      <div className={estilos.barraDoExtrato}>
        <div className={estilos.nota}>
          A agenda gera as aulas das próximas semanas a partir destes horários.
        </div>
        <Link className="kn-btn" to={`/horarios?aluno=${ficha.id}`}>
          Gerenciar horários
        </Link>
      </div>
      <div className={estilos.rolagem}>
        <table className="kn-table">
          <thead>
            <tr>
              <th>Dia</th>
              <th>Horário</th>
              <th className="kn-r">Duração</th>
              <th className="kn-r">Créditos</th>
              <th>Vigência</th>
            </tr>
          </thead>
          <tbody>
            {horarios.length === 0 && (
              <tr>
                <td colSpan={5} className={estilos.vazio}>
                  <div className="kn-vazio-fixo">
                    Nenhum horário fixo. Use "Gerenciar horários" para criar.
                  </div>
                </td>
              </tr>
            )}
            {horarios.map((h) => {
              const encerrado = h.vigente_ate !== null && h.vigente_ate < hoje
              return (
                <tr key={h.id}>
                  <td>{DIAS[h.dia_semana]}</td>
                  <td>{h.hora_inicio.slice(0, 5)}</td>
                  <td className="kn-r">{h.duracao_min} min</td>
                  <td className="kn-r">{formatarCreditos(h.creditos)}</td>
                  <td>
                    desde {formatarData(h.vigente_de)}
                    {h.vigente_ate &&
                      ` até ${formatarData(h.vigente_ate)}`}{' '}
                    {encerrado && <Badge>encerrado</Badge>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Painel>
  )
}
