import {
  BirthdayCake,
  HandCash,
  Plus,
  Search,
  Sort,
  WarningTriangle,
  Whatsapp,
} from 'iconoir-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAlunos, type AlunoDaLista } from '../../api/alunos'
import { useProximasAulas, type ProximaAula } from '../../api/aulas'
import { corDoAluno } from '../../lib/cores'
import {
  dataDoInstante,
  diaRelativo,
  formatarHora,
  hojeSP,
} from '../../lib/datas'
import {
  aniversariosProximos,
  type AniversarioProximo,
} from '../../lib/notificacoes'
import { formatarCreditos, formatarReais } from '../../lib/numeros'
import { Badge, Button, ErroDeCarga, tomDoSaldo } from '../../ui'
import { palavraDoSaldo } from '../../ui/saldo'
import { PagamentoModal } from '../ficha/Modais'
import { AlunoModal } from './AlunoModal'
import estilos from './Alunos.module.css'
import { AtivoModal } from './AtivoModal'
import {
  contarPorFiltro,
  filtrarAlunos,
  horariosResumidos,
  precisaDeAtencao,
  type FiltroDeAlunos,
  type OrdemDeAlunos,
} from './filtros'
import { MenuDeAcoes } from './MenuDeAcoes'

const FILTROS: [FiltroDeAlunos, string][] = [
  ['ativos', 'Ativos'],
  ['saldo', 'Saldo para cobrar'],
  ['aniversario', 'Aniversário perto'],
  ['inativos', 'Inativos'],
]

const ORDENS: [OrdemDeAlunos, string][] = [
  ['atencao', 'Precisam de atenção'],
  ['nome', 'Nome'],
  ['proxima', 'Próxima aula'],
  ['saldo', 'Saldo'],
]

type Janela =
  | { tipo: 'novo' }
  | { tipo: 'editar'; aluno: AlunoDaLista }
  | { tipo: 'pagamento'; aluno: AlunoDaLista }
  | { tipo: 'ativo'; aluno: AlunoDaLista }

/** "1 crédito", "0,5 crédito", "3 créditos". */
function creditos(valor: number): string {
  return `${formatarCreditos(valor)} ${Math.abs(valor) < 2 ? 'crédito' : 'créditos'}`
}

/** Link do WhatsApp do responsável (só dígitos, com o 55 do Brasil). */
function linkDoWhatsapp(celular: string | null | undefined): string | null {
  const digitos = (celular ?? '').replace(/\D/g, '')
  return digitos ? `https://wa.me/55${digitos}` : null
}

export function Alunos() {
  const navegar = useNavigate()
  const alunos = useAlunos()
  const proximas = useProximasAulas()
  const hoje = hojeSP()
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<FiltroDeAlunos>('ativos')
  const [ordem, setOrdem] = useState<OrdemDeAlunos>('atencao')
  const [janela, setJanela] = useState<Janela | null>(null)

  const todos = alunos.data ?? []
  const contagem = contarPorFiltro(todos, hoje)
  const lista = filtrarAlunos(todos, {
    busca,
    filtro,
    ordem,
    hoje,
    proximas: proximas.data,
  })
  const aniversarios = new Map(
    aniversariosProximos(todos, hoje).map((n) => [n.aluno.id, n]),
  )
  const atencao = todos
    .filter(precisaDeAtencao)
    .sort((a, b) => a.saldo - b.saldo)
  const emAberto = lista.reduce((t, a) => t + Math.max(0, a.saldo), 0)

  return (
    <>
      <header className={estilos.cabecalho}>
        <h1 className={estilos.titulo}>Alunos</h1>
        {alunos.isSuccess && (
          <span className={estilos.quantidade}>
            {contagem.ativos} {contagem.ativos === 1 ? 'ativo' : 'ativos'}
          </span>
        )}
        <span className={estilos.espaco} />
        <Button
          variant="primary"
          icon={<Plus />}
          onClick={() => setJanela({ tipo: 'novo' })}
        >
          Novo aluno
        </Button>
      </header>

      <div className={estilos.barra}>
        <label className={estilos.busca}>
          <Search />
          <input
            type="search"
            className="kn-input"
            placeholder="Buscar aluno ou responsável"
            aria-label="Buscar aluno ou responsável"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </label>
        <div className={estilos.chips} role="group" aria-label="Filtro">
          {FILTROS.map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={filtro === valor}
              className={[
                estilos.chip,
                filtro === valor ? estilos.chipLigado : '',
                valor === 'saldo' && contagem.saldo > 0
                  ? estilos.chipAlerta
                  : '',
              ].join(' ')}
              onClick={() => setFiltro(valor)}
            >
              {texto}{' '}
              <span className={estilos.contagem}>{contagem[valor]}</span>
            </button>
          ))}
        </div>
        <span className={estilos.espaco} />
        <label className={estilos.ordem}>
          <Sort />
          Ordenar
          <select
            className="kn-input"
            value={ordem}
            onChange={(e) => setOrdem(e.target.value as OrdemDeAlunos)}
          >
            {ORDENS.map(([valor, texto]) => (
              <option key={valor} value={valor}>
                {texto}
              </option>
            ))}
          </select>
        </label>
      </div>

      {atencao.length > 0 && filtro !== 'saldo' && (
        <div className={estilos.avisoDeSaldo} role="status">
          <WarningTriangle />
          {atencao.length === 1 && atencao[0] ? (
            <>
              <span>
                <b>{atencao[0].nome}</b>{' '}
                {atencao[0].saldo < 0
                  ? `está com saldo negativo (${creditos(atencao[0].saldo)}).`
                  : `está com ${creditos(atencao[0].saldo)}, abaixo do limite de alerta.`}
              </span>
              <span className={estilos.espaco} />
              <Button
                size="sm"
                icon={<HandCash />}
                onClick={() =>
                  atencao[0] &&
                  setJanela({ tipo: 'pagamento', aluno: atencao[0] })
                }
              >
                Registrar pagamento
              </Button>
            </>
          ) : (
            <>
              <span>
                <b>{atencao.length} alunos</b> estão com saldo abaixo do limite
                de alerta.
              </span>
              <span className={estilos.espaco} />
              <Button size="sm" onClick={() => setFiltro('saldo')}>
                Ver só eles
              </Button>
            </>
          )}
        </div>
      )}

      {alunos.isError && <ErroDeCarga oQue="os alunos" consultas={[alunos]} />}

      {!alunos.isError && (
        <div className={estilos.lista} role="table" aria-label="Alunos">
          <div role="rowgroup" className={estilos.grupoDoCabecalho}>
            <div role="row" className={estilos.cabecalhoDaLista}>
              <span role="columnheader">Aluno</span>
              <span role="columnheader">Responsável pagador</span>
              <span role="columnheader">Próxima aula</span>
              <span role="columnheader" className={estilos.direita}>
                Saldo
              </span>
              <span role="columnheader">
                <span className="kn-sr-only">Ações</span>
              </span>
            </div>
          </div>
          <div role="rowgroup">
            {alunos.isPending && (
              <div role="row" className={estilos.vazio}>
                <span role="cell">Carregando…</span>
              </div>
            )}
            {alunos.isSuccess && lista.length === 0 && (
              <div role="row" className={estilos.vazio}>
                <span role="cell">
                  {todos.length
                    ? 'Nenhum aluno encontrado.'
                    : 'Você ainda não tem alunos. Clique em + Novo aluno para começar.'}
                </span>
              </div>
            )}
            {lista.map((a) => (
              <LinhaDoAluno
                key={a.id}
                aluno={a}
                hoje={hoje}
                proxima={proximas.data?.get(a.id)}
                aniversario={aniversarios.get(a.id)}
                onAbrir={() => void navegar(`/alunos/${a.id}`)}
                onJanela={setJanela}
              />
            ))}
          </div>
          {lista.length > 0 && (
            <div className={estilos.rodape}>
              <span>
                {lista.length} {lista.length === 1 ? 'aluno' : 'alunos'} ·{' '}
                <b>{creditos(emAberto)}</b> pagos e ainda não usados
              </span>
              <span className={estilos.dica}>
                Clique num aluno para abrir a ficha
              </span>
            </div>
          )}
        </div>
      )}

      {janela?.tipo === 'novo' && (
        <AlunoModal onClose={() => setJanela(null)} />
      )}
      {janela?.tipo === 'editar' && (
        <AlunoModal aluno={janela.aluno} onClose={() => setJanela(null)} />
      )}
      {janela?.tipo === 'pagamento' && (
        <PagamentoModal aluno={janela.aluno} onClose={() => setJanela(null)} />
      )}
      {janela?.tipo === 'ativo' && (
        <AtivoModal aluno={janela.aluno} onClose={() => setJanela(null)} />
      )}
    </>
  )
}

function LinhaDoAluno({
  aluno: a,
  hoje,
  proxima,
  aniversario,
  onAbrir,
  onJanela,
}: {
  aluno: AlunoDaLista
  hoje: string
  proxima: ProximaAula | undefined
  aniversario: AniversarioProximo<AlunoDaLista> | undefined
  onAbrir: () => void
  onJanela: (j: Janela) => void
}) {
  const cor = corDoAluno(a.id)
  const atencao = precisaDeAtencao(a)
  const tom = tomDoSaldo(a.saldo, a.limite_alerta)
  const zap = linkDoWhatsapp(a.responsavel?.celular)
  const diaDaAula = proxima ? dataDoInstante(proxima.data_hora) : null
  const detalhes = [
    a.escola,
    a.serie,
    horariosResumidos(a.horarios, hoje),
    formatarReais(a.valor_aula),
  ].filter(Boolean)
  const parar = (e: React.MouseEvent) => e.stopPropagation()

  return (
    <div
      role="row"
      className={[
        estilos.linha,
        atencao ? estilos.atencao : '',
        a.ativo ? '' : estilos.inativa,
      ].join(' ')}
      style={
        {
          '--c': `var(--aluno-${cor})`,
          '--cs': `var(--aluno-${cor}-soft)`,
        } as React.CSSProperties
      }
      onClick={onAbrir}
    >
      <div role="cell" className={estilos.celulaAluno}>
        <span className={estilos.avatar} aria-hidden="true">
          {a.nome.trim().charAt(0).toUpperCase()}
        </span>
        <div className={estilos.identidade}>
          <div className={estilos.linhaDoNome}>
            <Link
              className={estilos.nome}
              to={`/alunos/${a.id}`}
              onClick={parar}
            >
              {a.nome}
            </Link>
            {aniversario && (
              <span className={estilos.niver}>
                <BirthdayCake />
                {aniversario.idade} anos{' '}
                {aniversario.dias === 0
                  ? 'hoje'
                  : aniversario.dias === 1
                    ? 'amanhã'
                    : `em ${aniversario.dias} dias`}
              </span>
            )}
            {!a.ativo && <Badge>inativo</Badge>}
          </div>
          <div className={estilos.sub}>{detalhes.join(' · ')}</div>
        </div>
      </div>

      <div role="cell" className={estilos.celulaResponsavel}>
        {a.responsavel ? (
          <>
            <div className={estilos.nomeDoResponsavel}>
              {a.responsavel.nome}
            </div>
            {zap && (
              <a
                className={estilos.zap}
                href={zap}
                target="_blank"
                rel="noreferrer"
                aria-label={`WhatsApp de ${a.responsavel.nome}: ${a.responsavel.celular ?? ''}`}
                onClick={parar}
              >
                <Whatsapp />
                {a.responsavel.celular}
              </a>
            )}
          </>
        ) : (
          <span className={estilos.sub}>Sem responsável</span>
        )}
      </div>

      <div role="cell" className={estilos.celulaProxima}>
        {proxima && diaDaAula ? (
          <>
            <b className={diaDaAula === hoje ? estilos.hoje : undefined}>
              {diaRelativo(diaDaAula, hoje)}
            </b>{' '}
            <span className={estilos.sub}>
              {formatarHora(proxima.data_hora)} · {proxima.duracao_min ?? 60}{' '}
              min
            </span>
          </>
        ) : (
          <span className={estilos.sub}>Sem aula marcada</span>
        )}
      </div>

      <div role="cell" className={estilos.celulaSaldo}>
        <span
          className={`${estilos.saldo} ${estilos[`saldo_${tom}`] ?? ''}`}
          aria-label={`${palavraDoSaldo[tom]}: ${formatarCreditos(a.saldo)} crédito(s)`}
        >
          <span className={estilos.numero}>{formatarCreditos(a.saldo)}</span>
          <small>{Math.abs(a.saldo) < 2 ? 'crédito' : 'créditos'}</small>
        </span>
        <span className={estilos.estado}>
          {tom === 'danger'
            ? 'negativo'
            : tom === 'warn'
              ? 'abaixo do limite'
              : 'em dia'}
        </span>
      </div>

      <div role="cell" className={estilos.celulaAcoes} onClick={parar}>
        <Button
          size="sm"
          icon={<HandCash />}
          aria-label={`Registrar pagamento de ${a.nome}`}
          onClick={() => onJanela({ tipo: 'pagamento', aluno: a })}
        >
          Pagamento
        </Button>
        <MenuDeAcoes
          rotulo={`Mais ações para ${a.nome}`}
          acoes={[
            { rotulo: 'Ver extrato', onSelecionar: onAbrir },
            {
              rotulo: 'Editar dados',
              onSelecionar: () => onJanela({ tipo: 'editar', aluno: a }),
            },
            {
              rotulo: a.ativo ? 'Desativar aluno' : 'Reativar aluno',
              perigo: a.ativo,
              onSelecionar: () => onJanela({ tipo: 'ativo', aluno: a }),
            },
          ]}
        />
      </div>
    </div>
  )
}
