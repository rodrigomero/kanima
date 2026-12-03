import { HandCash } from 'iconoir-react'
import type { AlunoDaLista } from '../../api/alunos'
import type { AulaDaAgenda } from '../../api/aulas'
import { formatarDiaCurto, formatarHora } from '../../lib/datas'
import {
  linkDeParabens,
  rotuloDoAniversario,
  rotuloDoSaldo,
  textoDoAniversario,
  textoDoSaldo,
  type AniversarioProximo,
  type SaldoParaCobrar,
} from '../../lib/notificacoes'
import { ActionRow, Button } from '../../ui'
import type { JanelaDeAula } from '../agenda/JanelasDeAula'

/**
 * Linhas de ação usadas pela Agenda ("Ações necessárias", versão curta) e pela
 * tela de Notificações (`completo`, com todos os botões do desenho).
 */

export function LinhaSemRegistro({
  aula,
  nome,
  completo,
  onAbrir,
  onVerNaAgenda,
}: {
  aula: AulaDaAgenda
  nome: string
  completo?: boolean
  onAbrir: (janela: JanelaDeAula) => void
  onVerNaAgenda?: () => void
}) {
  const quando = `${formatarDiaCurto(aula.data_hora)} às ${formatarHora(aula.data_hora)}`
  return (
    <ActionRow
      tone="pending"
      badge="Sem registro"
      title={nome}
      meta={
        completo
          ? `${quando} · ${aula.duracao_min ?? 60} min · já passou e não foi marcada`
          : `${quando} · já passou e não foi marcada`
      }
    >
      <Button
        size="sm"
        variant="primary"
        onClick={() => onAbrir({ tipo: 'realizada', aula })}
      >
        Realizada
      </Button>
      <Button size="sm" onClick={() => onAbrir({ tipo: 'falta', aula })}>
        Falta
      </Button>
      {completo && (
        <>
          <Button size="sm" onClick={() => onAbrir({ tipo: 'remarcar', aula })}>
            Remarcar
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => onAbrir({ tipo: 'cancelar', aula })}
          >
            Cancelar
          </Button>
          <Button size="sm" onClick={onVerNaAgenda}>
            Ver na agenda
          </Button>
        </>
      )}
    </ActionRow>
  )
}

export function LinhaSaldo({
  item,
  completo,
  onPagar,
  onVerExtrato,
}: {
  item: SaldoParaCobrar<AlunoDaLista>
  completo?: boolean
  onPagar: (aluno: AlunoDaLista) => void
  onVerExtrato?: () => void
}) {
  const { aluno, tom } = item
  return (
    <ActionRow
      tone={tom}
      badge={rotuloDoSaldo(tom)}
      title={aluno.nome}
      meta={textoDoSaldo(tom, aluno.saldo, aluno.limite_alerta)}
    >
      <Button
        size="sm"
        variant="primary"
        icon={<HandCash />}
        onClick={() => onPagar(aluno)}
      >
        Registrar pagamento
      </Button>
      {completo && (
        <Button size="sm" onClick={onVerExtrato}>
          Ver extrato
        </Button>
      )}
    </ActionRow>
  )
}

export function LinhaAniversario({
  item,
  completo,
  onDispensar,
  onVerFicha,
}: {
  item: AniversarioProximo<AlunoDaLista>
  completo?: boolean
  onDispensar: () => void
  onVerFicha?: () => void
}) {
  const parabens = linkDeParabens(
    item.aluno.responsavel?.celular,
    item.aluno.nome,
  )
  return (
    <ActionRow
      tone="info"
      badge={completo ? rotuloDoAniversario(item.dias) : 'Aniversário'}
      title={textoDoAniversario(item)}
      meta={
        item.aluno.temas_interesses
          ? `Temas favoritos: ${item.aluno.temas_interesses}`
          : undefined
      }
    >
      {parabens && (
        <Button
          size="sm"
          variant="primary"
          onClick={() => window.open(parabens, '_blank', 'noopener,noreferrer')}
        >
          Parabenizar
        </Button>
      )}
      {completo && (
        <Button size="sm" onClick={onVerFicha}>
          Ver ficha
        </Button>
      )}
      <Button size="sm" onClick={onDispensar}>
        Dispensar
      </Button>
    </ActionRow>
  )
}
