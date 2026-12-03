import { Link } from 'react-router'
import type { FichaDoAluno } from '../../api/ficha'
import { formatarData } from '../../lib/datas'
import { formatarCreditos, formatarReais } from '../../lib/numeros'
import { Badge, Button } from '../../ui'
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

const vazio = (v: string | null | undefined) => (v && v.trim() ? v : '—')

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

export function DadosAba({
  ficha,
  idade,
}: {
  ficha: FichaDoAluno
  idade: number | null
}) {
  const linhas: [string, React.ReactNode][] = [
    [
      'Nascimento',
      ficha.data_nascimento
        ? `${formatarData(ficha.data_nascimento)}${idade !== null ? ` (${idade} anos)` : ''}`
        : '—',
    ],
    ['Escola', vazio(ficha.escola)],
    ['Série', vazio(ficha.serie)],
    ['Temas e interesses', vazio(ficha.temas_interesses)],
    ['Objetivo das aulas', vazio(ficha.objetivo)],
    [
      'Restrições e cuidados',
      ficha.restricoes?.trim() ? (
        <span className={estilos.atencao}>{ficha.restricoes}</span>
      ) : (
        '—'
      ),
    ],
    ['Contato do aluno', vazio(ficha.contato)],
    ['Local da aula', vazio(ficha.endereco)],
    [
      'Aluno desde',
      ficha.data_vinculo ? formatarData(ficha.data_vinculo) : '—',
    ],
    ['Valor da aula', formatarReais(ficha.valor_aula)],
    ['Falta desconta crédito?', ficha.cobrar_falta ? 'Sim' : 'Não'],
    [
      'Alerta de saldo abaixo de',
      `${formatarCreditos(ficha.limite_alerta)} crédito(s)`,
    ],
    ['Observações', vazio(ficha.observacoes)],
  ]
  return (
    <Painel nome="Dados do aluno">
      <dl className={estilos.definicoes}>
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo} style={{ display: 'contents' }}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </Painel>
  )
}

export function ResponsavelAba({
  ficha,
  irmaos,
  onEditar,
}: {
  ficha: FichaDoAluno
  irmaos: string[]
  onEditar: () => void
}) {
  const r = ficha.responsavel
  return (
    <Painel nome="Responsável">
      {!r ? (
        <p className={estilos.paraEsquerda}>
          Sem responsável (aluno adulto). Use "Editar dados" para escolher um.
        </p>
      ) : (
        <>
          <div className={estilos.barraDoExtrato}>
            <span />
            <Button size="sm" onClick={onEditar}>
              Editar responsável
            </Button>
          </div>
          <dl className={estilos.definicoes}>
            {(
              [
                ['Nome', r.nome],
                ['Celular (cobrança)', vazio(r.celular)],
                ['E-mail', vazio(r.email)],
                ['Forma de pagamento', vazio(r.forma_pagamento)],
                [
                  'Dia de vencimento',
                  r.dia_vencimento ? `Todo dia ${r.dia_vencimento}` : '—',
                ],
                ['Observações', vazio(r.observacoes)],
              ] as const
            ).map(([rotulo, valor]) => (
              <div key={rotulo} style={{ display: 'contents' }}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
          {irmaos.length > 0 && (
            <p className={estilos.paraEsquerda} style={{ marginTop: 16 }}>
              Este responsável também paga por: {irmaos.join(', ')}.
            </p>
          )}
        </>
      )}
    </Painel>
  )
}
