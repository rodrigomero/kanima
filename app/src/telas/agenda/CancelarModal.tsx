import { useState, type FormEvent } from 'react'
import { useRegistrarAula } from '../../api/aulas'
import { mensagemDeErro } from '../../lib/erros'
import { Button, Modal, Notice, useToast } from '../../ui'
import estilos from './Agenda.module.css'
import { quandoDaAula } from './cabecalho'
import { CamposDeMotivo } from './CamposDeMotivo'
import {
  MOTIVOS_DE_CANCELAMENTO,
  motivoComQuem,
  QUEM_PEDIU,
  type MotivoLido,
} from './motivos'
import type { JanelaDaAulaProps } from './RealizadaModal'

/** "Cancelar aula?": quem cancelou, motivo e detalhe. Não gera lançamento. */
export function CancelarModal({ aula, aluno, onClose }: JanelaDaAulaProps) {
  const toast = useToast()
  const registrar = useRegistrarAula()
  const [motivo, setMotivo] = useState<MotivoLido>({
    quem: QUEM_PEDIU[0] ?? '',
    motivo: MOTIVOS_DE_CANCELAMENTO[0] ?? '',
    detalhe: '',
  })
  const [erro, setErro] = useState<string | null>(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    try {
      await registrar.mutateAsync({
        aulaId: aula.id,
        alunoId: aluno.id,
        status: 'cancelada',
        motivo: motivoComQuem(motivo.quem, motivo.motivo, motivo.detalhe),
      })
      toast.mostrar('Aula cancelada. Nenhum lançamento gerado.')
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
      title="Cancelar aula?"
      subtitle={`${aluno.nome} · ${quandoDaAula(aula)}`}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-cancelar"
            variant="danger"
            disabled={registrar.isPending}
          >
            Cancelar aula
          </Button>
        </>
      }
    >
      <form id="form-cancelar" onSubmit={(e) => void enviar(e)} noValidate>
        <CamposDeMotivo
          comQuem
          lista={MOTIVOS_DE_CANCELAMENTO}
          valor={motivo}
          onChange={setMotivo}
        />
        <div className={estilos.mensagem}>
          <Notice tone="info">
            A aula fica como <b>cancelada</b> (não é apagada) e não gera
            lançamento. As outras semanas da série não mudam.
          </Notice>
          {erro && <Notice tone="danger">{erro}</Notice>}
        </div>
      </form>
    </Modal>
  )
}
