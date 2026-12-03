import { useState } from 'react'
import { Link } from 'react-router'
import { useHistoricoDeAulas, type AulaDaAgenda } from '../../api/aulas'
import {
  dataDoInstante,
  diaRelativo,
  formatarDiaCurto,
  formatarDiaMes,
  formatarHora,
  hojeSP,
} from '../../lib/datas'
import { formatarCreditos } from '../../lib/numeros'
import { Badge, Button, ErroDeCarga } from '../../ui'
import type { JanelaDeAula } from '../agenda/JanelasDeAula'
import { SeloDaAula } from '../agenda/selo'
import { FILTROS_DE_AULAS, descontoDaAula, type FiltroDeAulas } from './aulas'
import estilos from './Ficha.module.css'

/** Quantas próximas aulas aparecem no topo da aba. */
const PROXIMAS_NA_ABA = 4

export interface AulasAbaProps {
  alunoId: string
  cobrarFalta: boolean
  /** Aulas agendadas do futuro, em ordem. */
  futuras: AulaDaAgenda[]
  /** Ids das futuras que o saldo não cobre. */
  semCredito: Set<string>
  agora: Date
  onJanela: (janela: JanelaDeAula) => void
}

export function AulasAba({
  alunoId,
  cobrarFalta,
  futuras,
  semCredito,
  agora,
  onJanela,
}: AulasAbaProps) {
  const [filtro, setFiltro] = useState<FiltroDeAulas>('todas')
  const status = FILTROS_DE_AULAS.find((f) => f.valor === filtro)?.status
  const historico = useHistoricoDeAulas(alunoId, status ?? null)
  const linhas = historico.data?.pages.flat() ?? []
  const hoje = hojeSP(agora)

  return (
    <section role="tabpanel" aria-label="Aulas">
      <h2 className={estilos.grupo}>Próximas</h2>
      {futuras.length === 0 ? (
        <p className={estilos.dadoVazio}>
          Nenhuma aula agendada. Use “Nova aula” ou crie um horário fixo.
        </p>
      ) : (
        <ul className={estilos.proximas}>
          {futuras.slice(0, PROXIMAS_NA_ABA).map((a) => {
            const dia = dataDoInstante(a.data_hora)
            return (
              <li key={a.id}>
                <Link className={estilos.proxima} to={`/agenda?dia=${dia}`}>
                  <b className={dia === hoje ? estilos.hoje : undefined}>
                    {diaRelativo(dia, hoje)}
                  </b>
                  <span>
                    {formatarHora(a.data_hora)}
                    {a.duracao_min ? ` · ${a.duracao_min} min` : ''}
                  </span>
                  {semCredito.has(a.id) && (
                    <Badge tone="warn">sem crédito</Badge>
                  )}
                  <span className={estilos.oculto}>, ver na agenda</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      <h2 className={estilos.grupo}>Já aconteceram</h2>
      <div className={estilos.filtros} role="group" aria-label="Filtrar aulas">
        {FILTROS_DE_AULAS.map((f) => (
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

      {historico.isError ? (
        <ErroDeCarga oQue="as aulas" consultas={[historico]} />
      ) : (
        <div className={`kn-card ${estilos.historico}`}>
          {historico.isPending && (
            <div className={estilos.vazio}>Carregando…</div>
          )}
          {!historico.isPending && linhas.length === 0 && (
            <div className={estilos.vazio}>Nenhuma aula por aqui.</div>
          )}
          {linhas.length > 0 && (
            <ul className={estilos.listaDeAulas}>
              {linhas.map((a) => (
                <LinhaDaAula
                  key={a.id}
                  aula={a}
                  agora={agora}
                  cobrarFalta={cobrarFalta}
                  onJanela={onJanela}
                />
              ))}
            </ul>
          )}
          {historico.hasNextPage && (
            <div className={estilos.maisAulas}>
              <Button
                size="sm"
                onClick={() => void historico.fetchNextPage()}
                disabled={historico.isFetchingNextPage}
              >
                Ver aulas anteriores
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

function LinhaDaAula({
  aula: a,
  agora,
  cobrarFalta,
  onJanela,
}: {
  aula: AulaDaAgenda
  agora: Date
  cobrarFalta: boolean
  onJanela: (janela: JanelaDeAula) => void
}) {
  const semRegistro = a.status === 'agendada'
  const registrada =
    a.status === 'realizada' ||
    a.status === 'falta_aluno' ||
    a.status === 'cancelada'
  const desconto = descontoDaAula(a, cobrarFalta)
  const diaDaSemana = formatarDiaCurto(a.data_hora).slice(0, 3)

  return (
    <li
      className={[
        estilos.aula,
        semRegistro ? estilos.aulaPendente : '',
        a.status === 'cancelada' || a.status === 'remarcada'
          ? estilos.aulaApagada
          : '',
      ].join(' ')}
    >
      <div className={estilos.dataDaAula}>
        <b>{formatarDiaMes(a.data_hora)}</b>
        <span>{diaDaSemana}</span>
        <span>{formatarHora(a.data_hora)}</span>
      </div>

      <div className={estilos.corpoDaAula}>
        <div className={estilos.topoDaAula}>
          <SeloDaAula aula={a} agora={agora} />
          {a.disciplina && (
            <span className={estilos.disciplina}>{a.disciplina}</span>
          )}
          {a.duracao_min && (
            <span className={estilos.duracao}>{a.duracao_min} min</span>
          )}
        </div>
        {semRegistro && (
          <p className={estilos.textoApagado}>
            A aula já passou. Registre o que aconteceu para atualizar o saldo.
          </p>
        )}
        {a.status === 'realizada' &&
          (a.conteudo ? (
            <p className={estilos.conteudo}>{a.conteudo}</p>
          ) : (
            <p className={estilos.textoApagado}>Sem resumo do conteúdo.</p>
          ))}
        {(a.status === 'falta_aluno' || a.status === 'cancelada') &&
          a.motivo && (
            <p className={estilos.textoApagado}>Motivo: {a.motivo}</p>
          )}
        {a.status === 'remarcada' && (
          <p className={estilos.textoApagado}>
            {a.remarcada_para
              ? `Remarcada para ${formatarDiaCurto(a.remarcada_para.data_hora)} às ${formatarHora(a.remarcada_para.data_hora)}.`
              : 'Remarcada.'}
            {a.motivo ? ` Motivo: ${a.motivo}` : ''}
          </p>
        )}
        {semRegistro && (
          <div className={estilos.botoesDaAula}>
            <Button
              size="sm"
              variant="primary"
              onClick={() => onJanela({ tipo: 'realizada', aula: a })}
            >
              Realizada
            </Button>
            <Button
              size="sm"
              onClick={() => onJanela({ tipo: 'falta', aula: a })}
            >
              Falta
            </Button>
            <Button
              size="sm"
              onClick={() => onJanela({ tipo: 'remarcar', aula: a })}
            >
              Remarcar
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => onJanela({ tipo: 'cancelar', aula: a })}
            >
              Cancelar
            </Button>
          </div>
        )}
        {registrada && (
          <button
            type="button"
            className={estilos.linkBotao}
            onClick={() => onJanela({ tipo: 'alterar', aula: a })}
          >
            Alterar registro
            <span className={estilos.oculto}>
              {' '}
              de {formatarDiaCurto(a.data_hora)}
            </span>
          </button>
        )}
      </div>

      <div className={estilos.creditosDaAula}>
        {semRegistro ? (
          <>
            <b>{formatarCreditos(a.creditos)}</b>
            <span>{Math.abs(a.creditos) < 2 ? 'crédito' : 'créditos'}</span>
          </>
        ) : desconto > 0 ? (
          <>
            <b>−{formatarCreditos(desconto)}</b>
            <span>{Math.abs(desconto) < 2 ? 'crédito' : 'créditos'}</span>
          </>
        ) : a.status === 'falta_aluno' ? (
          <span>não descontou</span>
        ) : (
          <span aria-label="sem desconto">—</span>
        )}
      </div>
    </li>
  )
}
