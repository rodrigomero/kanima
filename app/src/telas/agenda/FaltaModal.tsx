import { useState, type FormEvent } from 'react'
import { useRegistrarAula } from '../../api/aulas'
import { mensagemDeErro } from '../../lib/erros'
import { formatarCreditos } from '../../lib/numeros'
import { Button, Check, Modal, Notice, useToast } from '../../ui'
import estilos from './Agenda.module.css'
import { quandoDaAula } from './cabecalho'
import { CamposDeMotivo } from './CamposDeMotivo'
import { MOTIVOS_DE_FALTA, motivoDaFalta, type MotivoLido } from './motivos'
import type { JanelaDaAulaProps } from './RealizadaModal'

/** "Falta do aluno": motivo, detalhe e se desconta o crédito. */
export function FaltaModal({ aula, aluno, onClose }: JanelaDaAulaProps) {
  const toast = useToast()
  const registrar = useRegistrarAula()
  const [motivo, setMotivo] = useState<MotivoLido>({
    quem: '',
    motivo: MOTIVOS_DE_FALTA[0] ?? '',
    detalhe: '',
  })
  const [cobrar, setCobrar] = useState(aluno.cobrar_falta)
  const [erro, setErro] = useState<string | null>(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    try {
      const r = await registrar.mutateAsync({
        aulaId: aula.id,
        alunoId: aluno.id,
        status: 'falta_aluno',
        motivo: motivoDaFalta(motivo.motivo, motivo.detalhe),
        cobrarFalta: cobrar,
      })
      toast.mostrar(
        cobrar
          ? `Falta registrada. Lançamento de ${formatarCreditos(-aula.creditos)} crédito(s). Saldo de ${aluno.nome}: ${formatarCreditos(r.saldo)}.`
          : 'Falta registrada, sem desconto de crédito.',
      )
    } catch (x) {
      setErro(mensagemDeErro(x))
      return
    }
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title={`Falta do aluno · ${aluno.nome}`}
      subtitle={quandoDaAula(aula)}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-falta"
            variant="primary"
            disabled={registrar.isPending}
          >
            Confirmar falta
          </Button>
        </>
      }
    >
      <form id="form-falta" onSubmit={(e) => void enviar(e)} noValidate>
        <CamposDeMotivo
          lista={MOTIVOS_DE_FALTA}
          valor={motivo}
          onChange={setMotivo}
          exemplo="Ex.: avisou pelo WhatsApp no mesmo dia"
        />
        <div className={estilos.check}>
          <Check checked={cobrar} onChange={(e) => setCobrar(e.target.checked)}>
            Descontar o crédito desta aula
          </Check>
        </div>
        <p className={estilos.dica}>
          Padrão do aluno: {aluno.cobrar_falta ? 'cobra' : 'não cobra'} falta.
          Você pode mudar só para esta aula.
        </p>
        {erro && (
          <div className={estilos.mensagem}>
            <Notice tone="danger">{erro}</Notice>
          </div>
        )}
      </form>
    </Modal>
  )
}
