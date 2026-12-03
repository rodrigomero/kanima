import { useState, type FormEvent } from 'react'
import { useRemarcarAula } from '../../api/aulas'
import {
  dataDoInstante,
  formatarDiaCurto,
  formatarHora,
  instanteSP,
} from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { Button, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Agenda.module.css'
import { quandoDaAula } from './cabecalho'
import { CamposDeMotivo } from './CamposDeMotivo'
import {
  MOTIVOS_DE_REMARCACAO,
  motivoComQuem,
  QUEM_PEDIU,
  type MotivoLido,
} from './motivos'
import type { JanelaDaAulaProps } from './RealizadaModal'

export const MSG_NOVA_DATA = 'Informe a nova data e a nova hora.'

/** "Remarcar": nova data e hora, quem pediu, motivo e detalhe. */
export function RemarcarModal({
  aula,
  aluno,
  onClose,
  onIrParaDia,
}: JanelaDaAulaProps & { onIrParaDia?: (data: string) => void }) {
  const toast = useToast()
  const remarcar = useRemarcarAula()
  const [data, setData] = useState(dataDoInstante(aula.data_hora))
  const [hora, setHora] = useState(formatarHora(aula.data_hora))
  const [motivo, setMotivo] = useState<MotivoLido>({
    quem: QUEM_PEDIU[0] ?? '',
    motivo: MOTIVOS_DE_REMARCACAO[0] ?? '',
    detalhe: '',
  })
  const [erroDeCampo, setErroDeCampo] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!data || !hora) {
      setErroDeCampo(MSG_NOVA_DATA)
      return
    }
    const nova = instanteSP(data, hora)
    try {
      await remarcar.mutateAsync({
        aulaId: aula.id,
        novaDataHora: nova,
        motivo: motivoComQuem(motivo.quem, motivo.motivo, motivo.detalhe),
      })
      toast.mostrar(
        `Aula remarcada para ${formatarDiaCurto(nova)} às ${formatarHora(nova)}.`,
      )
    } catch (x) {
      setErro(mensagemDeErro(x))
      return
    }
    onIrParaDia?.(data)
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title={`Remarcar · ${aluno.nome}`}
      subtitle={`Aula atual: ${quandoDaAula(aula)}`}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-remarcar"
            variant="primary"
            disabled={remarcar.isPending}
          >
            Remarcar
          </Button>
        </>
      }
    >
      <form id="form-remarcar" onSubmit={(e) => void enviar(e)} noValidate>
        <div className={estilos.par}>
          <Field
            label="Nova data"
            type="date"
            value={data}
            error={erroDeCampo ?? undefined}
            onChange={(e) => {
              setErroDeCampo(null)
              setData(e.target.value)
            }}
          />
          <Field
            label="Nova hora"
            type="time"
            value={hora}
            onChange={(e) => {
              setErroDeCampo(null)
              setHora(e.target.value)
            }}
          />
        </div>
        <CamposDeMotivo
          comQuem
          rotuloDoQuem="Quem pediu?"
          lista={MOTIVOS_DE_REMARCACAO}
          valor={motivo}
          onChange={setMotivo}
        />
        <div className={estilos.mensagem}>
          <Notice tone="info">
            A aula atual vira <b>remarcada</b> e é criada uma nova aula
            agendada, ligada a ela. A série continua igual nas outras semanas.
          </Notice>
          {erro && <Notice tone="danger">{erro}</Notice>}
        </div>
      </form>
    </Modal>
  )
}
