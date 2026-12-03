import { zodResolver } from '@hookform/resolvers/zod'
import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import {
  useEstornarLancamento,
  useRegistrarAjuste,
  useRegistrarPagamento,
  validarComprovante,
  type FichaDoAluno,
  type LinhaDoExtrato,
  type ResultadoDoLancamento,
} from '../../api/ficha'
import { useSessao } from '../../auth/sessao-contexto'
import { formatarDiaCurto, hojeSP } from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import {
  formatarCreditos,
  lerDecimal,
  somarCreditos,
  formatarReais,
} from '../../lib/numeros'
import { Button, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Ficha.module.css'
import {
  esquemaAjuste,
  esquemaPagamento,
  type DadosDoAjuste,
  type DadosDoPagamento,
} from './esquemas'
import {
  calcularAviso,
  sugerirCreditos,
  textoDoAviso,
  textoDosCreditos,
} from './pagamento'

type AlunoDaJanela = Pick<FichaDoAluno, 'id' | 'nome' | 'valor_aula' | 'saldo'>

type AlunoDoPagamento = AlunoDaJanela & { responsavel: { nome: string } | null }

export type PagamentoModalProps = { onClose: () => void } &
  // Da ficha: o aluno já está definido.
  (
    | { aluno: AlunoDoPagamento; alunos?: undefined }
    // Da tela Pagamentos: a janela pergunta qual é o aluno.
    | { aluno?: undefined; alunos: AlunoDoPagamento[] }
  )

/** "Registrar pagamento": créditos sugeridos, aviso de diferença e comprovante. */
export function PagamentoModal({
  aluno: alunoFixo,
  alunos,
  onClose,
}: PagamentoModalProps) {
  const [alunoId, setAlunoId] = useState('')
  const aluno: AlunoDoPagamento | undefined =
    alunoFixo ?? alunos?.find((a) => a.id === alunoId)
  const toast = useToast()
  const { professor } = useSessao()
  const registrar = useRegistrarPagamento()
  const [erro, setErro] = useState<string | null>(null)
  const [arquivo, setArquivo] = useState<File | null>(null)
  const creditosEditados = useRef(false)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DadosDoPagamento>({
    resolver: zodResolver(esquemaPagamento),
    defaultValues: { valor: '', creditos: '', data: hojeSP(), descricao: '' },
  })
  const [valor, creditos] = useWatch({ control, name: ['valor', 'creditos'] })
  const valorPago = lerDecimal(valor)
  const creditosLidos = lerDecimal(creditos)
  const aviso = !aluno
    ? 'Escolha o aluno para ver os créditos sugeridos e o saldo.'
    : valorPago !== null &&
        valorPago > 0 &&
        creditosLidos !== null &&
        creditosLidos > 0
      ? textoDoAviso(
          {
            creditos: creditosLidos,
            valorAula: aluno.valor_aula,
            saldoAtual: aluno.saldo,
            nome: aluno.nome,
          },
          calcularAviso({
            valorPago,
            creditos: creditosLidos,
            valorAula: aluno.valor_aula,
            saldoAtual: aluno.saldo,
          }),
        )
      : 'Informe o valor pago. O sistema sugere os créditos, mas você decide quantos ele vale.'

  const campoValor = register('valor')
  const campoCreditos = register('creditos')

  async function enviar(dados: DadosDoPagamento) {
    setErro(null)
    if (!professor) return
    if (!aluno) {
      setErro('Escolha o aluno.')
      return
    }
    if (arquivo) {
      const problema = validarComprovante(arquivo)
      if (problema) {
        setErro(problema)
        return
      }
    }
    const creditosFinais = lerDecimal(dados.creditos) ?? 0
    try {
      await registrar.mutateAsync({
        alunoId: aluno.id,
        valorPago: lerDecimal(dados.valor) ?? 0,
        creditos: creditosFinais,
        data: dados.data,
        descricao: dados.descricao,
        comprovante: arquivo,
        professorId: professor.id,
      })
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    toast.mostrar(
      `Pagamento registrado: +${formatarCreditos(creditosFinais)} crédito(s). Saldo de ${aluno.nome}: ${formatarCreditos(somarCreditos(aluno.saldo, creditosFinais))}.`,
    )
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title={`Registrar pagamento${alunoFixo ? ` · ${alunoFixo.nome}` : ''}`}
      subtitle={
        aluno
          ? `Responsável: ${aluno.responsavel?.nome ?? '—'} · aula a ${formatarReais(aluno.valor_aula)}`
          : 'Escolha o aluno que recebeu os créditos.'
      }
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-pagamento"
            variant="primary"
            disabled={isSubmitting}
          >
            Salvar pagamento
          </Button>
        </>
      }
    >
      <form
        id="form-pagamento"
        onSubmit={(e) => void handleSubmit(enviar)(e)}
        noValidate
      >
        {alunos && (
          <Field
            as="select"
            label="Aluno"
            value={alunoId}
            options={[
              { value: '', label: 'Escolher aluno…' },
              ...alunos.map((a) => ({ value: a.id, label: a.nome })),
            ]}
            onChange={(e) => {
              setAlunoId(e.target.value)
              const escolhido = alunos.find((a) => a.id === e.target.value)
              if (escolhido && !creditosEditados.current) {
                const sugestao = sugerirCreditos(
                  lerDecimal(valor) ?? 0,
                  escolhido.valor_aula,
                )
                setValue('creditos', sugestao ? formatarCreditos(sugestao) : '')
              }
            }}
          />
        )}
        <div className={estilos.par}>
          <Field
            label="Valor pago (R$)"
            inputMode="decimal"
            error={errors.valor?.message}
            {...campoValor}
            onChange={(e) => {
              void campoValor.onChange(e)
              if (!creditosEditados.current) {
                const sugestao = sugerirCreditos(
                  lerDecimal(e.target.value) ?? 0,
                  aluno?.valor_aula ?? 0,
                )
                setValue('creditos', sugestao ? formatarCreditos(sugestao) : '')
              }
            }}
          />
          <Field
            label="Quantos créditos vale?"
            hint="O sistema sugere, mas você decide."
            inputMode="decimal"
            error={errors.creditos?.message}
            {...campoCreditos}
            onChange={(e) => {
              creditosEditados.current = true
              void campoCreditos.onChange(e)
            }}
          />
        </div>
        <div className={estilos.par}>
          <Field
            label="Data"
            type="date"
            error={errors.data?.message}
            {...register('data')}
          />
          <Field
            label="Comprovante Pix"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
            onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
          />
        </div>
        <Field
          label="Descrição"
          placeholder="Ex.: Pix de dezembro"
          {...register('descricao')}
        />
        <div className={estilos.aviso}>
          <Notice tone="info">{aviso}</Notice>
        </div>
        {erro && (
          <div className={estilos.erro}>
            <Notice tone="danger">{erro}</Notice>
          </div>
        )}
      </form>
    </Modal>
  )
}

export interface AjusteModalProps {
  aluno: AlunoDaJanela
  onClose: () => void
}

/** "Ajuste manual": créditos (aceita negativo), data e motivo obrigatório. */
export function AjusteModal({ aluno, onClose }: AjusteModalProps) {
  const toast = useToast()
  const registrar = useRegistrarAjuste()
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DadosDoAjuste>({
    resolver: zodResolver(esquemaAjuste),
    defaultValues: { creditos: '', data: hojeSP(), motivo: '' },
  })

  async function enviar(dados: DadosDoAjuste) {
    setErro(null)
    let resultado: ResultadoDoLancamento
    try {
      resultado = await registrar.mutateAsync({
        alunoId: aluno.id,
        creditos: lerDecimal(dados.creditos) ?? 0,
        data: dados.data,
        descricao: dados.motivo,
      })
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    toast.mostrar(
      `Ajuste registrado: ${textoDosCreditos(resultado.creditos)} crédito(s). Saldo de ${aluno.nome}: ${formatarCreditos(resultado.saldo)}.`,
    )
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title={`Ajuste manual · ${aluno.nome}`}
      subtitle="Para corrigir o saldo sem mexer em lançamentos antigos."
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-ajuste"
            variant="primary"
            disabled={isSubmitting}
          >
            Salvar ajuste
          </Button>
        </>
      }
    >
      <form
        id="form-ajuste"
        onSubmit={(e) => void handleSubmit(enviar)(e)}
        noValidate
      >
        <div className={estilos.par}>
          <Field
            label="Créditos (use − para tirar)"
            placeholder="Ex.: 1 ou -0,5"
            inputMode="decimal"
            error={errors.creditos?.message}
            {...register('creditos')}
          />
          <Field
            label="Data"
            type="date"
            error={errors.data?.message}
            {...register('data')}
          />
        </div>
        <Field
          label="Motivo (obrigatório)"
          placeholder="Ex.: aula de reposição combinada"
          error={errors.motivo?.message}
          {...register('motivo')}
        />
        {erro && (
          <div className={estilos.erro}>
            <Notice tone="danger">{erro}</Notice>
          </div>
        )}
      </form>
    </Modal>
  )
}

export interface EstornoModalProps {
  lancamento: LinhaDoExtrato
  alunoNome: string
  onClose: () => void
}

/** Confirmação de estorno de um pagamento ou ajuste. */
export function EstornoModal({
  lancamento,
  alunoNome,
  onClose,
}: EstornoModalProps) {
  const toast = useToast()
  const estornar = useEstornarLancamento()
  const [erro, setErro] = useState<string | null>(null)
  const contrario = -lancamento.creditos
  const sinal = (n: number) => (n > 0 ? '+' : '−')
  const modulo = (n: number) => formatarCreditos(Math.abs(n))

  async function confirmar() {
    setErro(null)
    let resultado: ResultadoDoLancamento
    try {
      resultado = await estornar.mutateAsync({
        lancamentoId: lancamento.id,
        alunoId: lancamento.aluno_id,
      })
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    toast.mostrar(
      `Estorno registrado: ${textoDosCreditos(resultado.creditos)} crédito(s). Saldo de ${alunoNome}: ${formatarCreditos(resultado.saldo)}. O lançamento original foi mantido.`,
    )
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title="Estornar lançamento?"
      subtitle={`${formatarDiaCurto(lancamento.data)} · ${lancamento.descricao ?? lancamento.tipo} · ${sinal(lancamento.creditos)}${modulo(lancamento.creditos)} crédito(s)`}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            variant="danger"
            onClick={() => void confirmar()}
            disabled={estornar.isPending}
          >
            Estornar
          </Button>
        </>
      }
    >
      <Notice tone="info">
        Será criado um{' '}
        <b>
          novo lançamento de {sinal(contrario)}
          {modulo(contrario)}
        </b>{' '}
        ligado a este. O original <b>não é apagado nem editado</b> e continua
        aparecendo no extrato, marcado como estornado.
      </Notice>
      {erro && (
        <div className={estilos.erro}>
          <Notice tone="danger">{erro}</Notice>
        </div>
      )}
    </Modal>
  )
}
