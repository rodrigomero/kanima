import { useState, type FormEvent } from 'react'
import { useRegistrarAula } from '../../api/aulas'
import { dataDoInstante, hojeSP } from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { formatarCreditos, lerDecimal } from '../../lib/numeros'
import { Button, Check, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Agenda.module.css'
import { quandoDaAula } from './cabecalho'
import { CamposDeMotivo } from './CamposDeMotivo'
import {
  avisoDeRegistroAntigo,
  lerMotivo,
  MOTIVOS_DE_CANCELAMENTO,
  MOTIVOS_DE_FALTA,
  motivoComQuem,
  motivoDaFalta,
} from './motivos'
import { MSG_CREDITOS, type JanelaDaAulaProps } from './RealizadaModal'

type NovoStatus = 'realizada' | 'falta_aluno' | 'cancelada'

const OPCOES = [
  { value: 'realizada', label: 'Realizada' },
  { value: 'falta_aluno', label: 'Falta do aluno' },
  { value: 'cancelada', label: 'Cancelada' },
]

function statusInicial(status: string): NovoStatus {
  return status === 'falta_aluno' || status === 'cancelada'
    ? status
    : 'realizada'
}

/** "Alterar registro": corrige status, conteúdo, créditos e motivo de uma aula já registrada. */
export function AlterarRegistroModal({
  aula,
  aluno,
  onClose,
}: JanelaDaAulaProps) {
  const toast = useToast()
  const registrar = useRegistrarAula()
  const [status, setStatus] = useState<NovoStatus>(statusInicial(aula.status))
  const [conteudo, setConteudo] = useState(aula.conteudo ?? '')
  const [creditos, setCreditos] = useState(formatarCreditos(aula.creditos))
  const [cobrar, setCobrar] = useState(aula.cobrar_falta ?? aluno.cobrar_falta)
  const [motivoFalta, setMotivoFalta] = useState(
    lerMotivo(
      aula.status === 'falta_aluno' ? aula.motivo : null,
      MOTIVOS_DE_FALTA,
      false,
    ),
  )
  const [motivoCancelamento, setMotivoCancelamento] = useState(
    lerMotivo(
      aula.status === 'cancelada' ? aula.motivo : null,
      MOTIVOS_DE_CANCELAMENTO,
      true,
    ),
  )
  const [erroDeCampo, setErroDeCampo] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const aviso = avisoDeRegistroAntigo(dataDoInstante(aula.data_hora), hojeSP())

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    const lidos = lerDecimal(creditos)
    if (status !== 'cancelada' && (lidos === null || lidos <= 0)) {
      setErroDeCampo(MSG_CREDITOS)
      return
    }
    try {
      const r = await registrar.mutateAsync({
        aulaId: aula.id,
        alunoId: aluno.id,
        status,
        conteudo:
          status === 'realizada' ? conteudo.trim() || undefined : undefined,
        creditos: status === 'cancelada' ? undefined : (lidos ?? undefined),
        motivo:
          status === 'falta_aluno'
            ? motivoDaFalta(motivoFalta.motivo, motivoFalta.detalhe)
            : status === 'cancelada'
              ? motivoComQuem(
                  motivoCancelamento.quem,
                  motivoCancelamento.motivo,
                  motivoCancelamento.detalhe,
                )
              : undefined,
        cobrarFalta: status === 'falta_aluno' ? cobrar : undefined,
      })
      toast.mostrar(
        `Registro alterado. Saldo de ${aluno.nome}: ${formatarCreditos(r.saldo)}.`,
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
      title={`Alterar registro · ${aluno.nome}`}
      subtitle={quandoDaAula(aula)}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-alterar"
            variant="primary"
            disabled={registrar.isPending}
          >
            Salvar alteração
          </Button>
        </>
      }
    >
      <form id="form-alterar" onSubmit={(e) => void enviar(e)} noValidate>
        {aviso && (
          <div
            className={estilos.mensagem}
            style={{ marginTop: 0, marginBottom: 14 }}
          >
            <Notice tone="warn">{aviso}</Notice>
          </div>
        )}
        <Field
          as="select"
          label="Status"
          value={status}
          onChange={(e) => {
            setErroDeCampo(null)
            setStatus(e.target.value as NovoStatus)
          }}
          options={OPCOES}
        />
        {status === 'realizada' && (
          <Field
            as="textarea"
            label="Resumo do conteúdo (inclua o vocabulário)"
            rows={4}
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
          />
        )}
        {status !== 'cancelada' && (
          <div className={estilos.par}>
            <Field
              label="Créditos da aula"
              inputMode="decimal"
              value={creditos}
              error={erroDeCampo ?? undefined}
              onChange={(e) => {
                setErroDeCampo(null)
                setCreditos(e.target.value)
              }}
            />
          </div>
        )}
        {status === 'falta_aluno' && (
          <>
            <CamposDeMotivo
              lista={MOTIVOS_DE_FALTA}
              valor={motivoFalta}
              onChange={setMotivoFalta}
            />
            <div className={estilos.check}>
              <Check
                checked={cobrar}
                onChange={(e) => setCobrar(e.target.checked)}
              >
                Descontar o crédito desta aula
              </Check>
            </div>
          </>
        )}
        {status === 'cancelada' && (
          <CamposDeMotivo
            comQuem
            lista={MOTIVOS_DE_CANCELAMENTO}
            valor={motivoCancelamento}
            onChange={setMotivoCancelamento}
          />
        )}
        <div className={estilos.mensagem}>
          <Notice tone="info">
            O sistema acerta os lançamentos sozinho: nada é apagado, só
            estornado ou lançado de novo.
          </Notice>
          {erro && <Notice tone="danger">{erro}</Notice>}
        </div>
      </form>
    </Modal>
  )
}
