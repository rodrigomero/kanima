import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useEncerrarHorario, type HorarioDaLista } from '../../api/horarios'
import { formatarData, hojeSP } from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { Button, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Horarios.module.css'
import { esquemaEncerrar, type DadosDoEncerramento } from './esquemas'
import { nomeDoDia } from './regras'

export interface EncerrarModalProps {
  horario: HorarioDaLista
  /** Quantas aulas agendadas do horário caem depois da data escolhida. */
  contarCanceladas: (ultima: string) => number
  onClose: () => void
}

/** Encerra o horário: as aulas agendadas depois da última data são canceladas, nunca apagadas. */
export function EncerrarModal({
  horario,
  contarCanceladas,
  onClose,
}: EncerrarModalProps) {
  const toast = useToast()
  const encerrar = useEncerrarHorario()
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DadosDoEncerramento>({
    resolver: zodResolver(esquemaEncerrar),
    defaultValues: { ultima: hojeSP() },
  })
  const ultima = useWatch({ control, name: 'ultima' })

  async function enviar(dados: DadosDoEncerramento) {
    setErro(null)
    try {
      const canceladas = await encerrar.mutateAsync({
        horarioId: horario.id,
        ultimaData: dados.ultima,
      })
      toast.mostrar(
        `Horário encerrado em ${formatarData(dados.ultima)}. ${canceladas} aula(s) futura(s) cancelada(s).`,
      )
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title="Encerrar horário fixo?"
      subtitle={`${horario.aluno.nome} · ${nomeDoDia(horario.dia_semana)} ${horario.hora_inicio.slice(0, 5)}`}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-encerrar"
            variant="danger"
            disabled={isSubmitting}
          >
            Encerrar horário
          </Button>
        </>
      }
    >
      <form
        id="form-encerrar"
        onSubmit={(e) => void handleSubmit(enviar)(e)}
        noValidate
      >
        <Field
          label="Última aula da série"
          type="date"
          error={errors.ultima?.message}
          {...register('ultima')}
        />
        {ultima && (
          <div className={estilos.mensagem}>
            <Notice tone="info">
              {contarCanceladas(ultima)} aula(s) agendada(s) depois dessa data
              serão <b>canceladas</b> (não apagadas). O histórico e as aulas já
              realizadas continuam.
            </Notice>
          </div>
        )}
        {erro && (
          <div className={estilos.mensagem}>
            <Notice tone="danger">{erro}</Notice>
          </div>
        )}
      </form>
    </Modal>
  )
}
