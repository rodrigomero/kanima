import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import {
  useResponsaveis,
  useSalvarAluno,
  useSalvarResponsavel,
  type AlunoDaLista,
  type Responsavel,
} from '../../api/alunos'
import { hojeSP } from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { formatarCreditos } from '../../lib/numeros'
import { Button, Check, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Alunos.module.css'
import {
  esquemaAluno,
  montarAluno,
  montarResponsavel,
  RESPONSAVEL_NENHUM,
  RESPONSAVEL_NOVO,
  type DadosDoFormulario,
} from './esquema'

const ID_FORMULARIO = 'form-aluno'

function valoresIniciais(aluno?: AlunoDaLista): DadosDoFormulario {
  return {
    nome: aluno?.nome ?? '',
    escola: aluno?.escola ?? '',
    serie: aluno?.serie ?? '',
    contato: aluno?.contato ?? '',
    data_vinculo: aluno ? (aluno.data_vinculo ?? '') : hojeSP(),
    endereco: aluno?.endereco ?? '',
    valor_aula: aluno ? String(aluno.valor_aula).replace('.', ',') : '',
    limite_alerta: aluno ? formatarCreditos(aluno.limite_alerta) : '1',
    cobrar_falta: aluno?.cobrar_falta ?? false,
    data_nascimento: aluno?.data_nascimento ?? '',
    objetivo: aluno?.objetivo ?? '',
    temas_interesses: aluno?.temas_interesses ?? '',
    restricoes: aluno?.restricoes ?? '',
    observacoes: aluno?.observacoes ?? '',
    responsavel: aluno
      ? (aluno.responsavel_id ?? RESPONSAVEL_NENHUM)
      : RESPONSAVEL_NOVO,
    resp_nome: '',
    resp_celular: '',
    resp_email: '',
    resp_forma_pagamento: '',
    resp_dia_vencimento: '',
    resp_observacoes: '',
  }
}

export interface AlunoModalProps {
  /** Sem aluno, é o cadastro de um novo. */
  aluno?: AlunoDaLista
  onClose: () => void
}

/** Janela de novo aluno e de edição dos dados do aluno. */
export function AlunoModal({ aluno, onClose }: AlunoModalProps) {
  const responsaveis = useResponsaveis()
  // Ao editar aluno com responsável, o formulário só nasce com a lista pronta:
  // senão a caixa "Responsável" não acharia a opção e cairia em "Novo responsável".
  if (aluno?.responsavel_id && responsaveis.isPending) {
    return (
      <Modal aberto onClose={onClose} title="Editar aluno">
        <p className={estilos.resumo}>Carregando…</p>
      </Modal>
    )
  }
  return (
    <FormularioDeAluno
      aluno={aluno}
      onClose={onClose}
      responsaveis={responsaveis.data ?? []}
    />
  )
}

function FormularioDeAluno({
  aluno,
  onClose,
  responsaveis,
}: AlunoModalProps & { responsaveis: Responsavel[] }) {
  const toast = useToast()
  const salvarAluno = useSalvarAluno()
  const salvarResponsavel = useSalvarResponsavel()
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DadosDoFormulario>({
    resolver: zodResolver(esquemaAluno),
    defaultValues: valoresIniciais(aluno),
  })
  const escolhido = useWatch({ control, name: 'responsavel' })
  const existente = responsaveis.find((r) => r.id === escolhido)

  async function enviar(dados: DadosDoFormulario) {
    setErro(null)
    let responsavelId: string | null = null
    try {
      if (dados.responsavel === RESPONSAVEL_NOVO) {
        const novo = await salvarResponsavel.mutateAsync(
          montarResponsavel(dados),
        )
        responsavelId = novo.id
        // Se gravar o aluno falhar, o responsável já existe: numa nova
        // tentativa, ele é escolhido em vez de ser criado de novo.
        setValue('responsavel', novo.id)
      } else if (dados.responsavel !== RESPONSAVEL_NENHUM) {
        responsavelId = dados.responsavel
      }
      await salvarAluno.mutateAsync({
        ...montarAluno(dados),
        id: aluno?.id,
        responsavel_id: responsavelId,
      })
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    toast.mostrar(aluno ? 'Dados atualizados.' : 'Aluno cadastrado.')
    onClose()
  }

  const opcoesDeResponsavel = [
    { value: RESPONSAVEL_NOVO, label: 'Novo responsável' },
    ...responsaveis.map((r) => ({ value: r.id, label: r.nome })),
    { value: RESPONSAVEL_NENHUM, label: 'Sem responsável (aluno adulto)' },
  ]

  return (
    <Modal
      aberto
      onClose={onClose}
      title={aluno ? 'Editar aluno' : 'Novo aluno'}
      subtitle={
        aluno
          ? undefined
          : 'O saldo começa em 0. Para saldo inicial, registre um pagamento ou ajuste depois.'
      }
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form={ID_FORMULARIO}
            variant="primary"
            disabled={isSubmitting}
          >
            Salvar
          </Button>
        </>
      }
    >
      <form
        id={ID_FORMULARIO}
        className={estilos.formulario}
        onSubmit={(e) => void handleSubmit(enviar)(e)}
        noValidate
      >
        <Field
          label="Nome do aluno *"
          error={errors.nome?.message}
          {...register('nome')}
        />
        <div className={estilos.par}>
          <Field label="Escola" {...register('escola')} />
          <Field label="Série" {...register('serie')} />
        </div>
        <div className={estilos.par}>
          <Field
            label="Contato do aluno (celular)"
            inputMode="tel"
            {...register('contato')}
          />
          <Field
            label="Aluno desde"
            type="date"
            {...register('data_vinculo')}
          />
        </div>
        <Field label="Local da aula (endereço)" {...register('endereco')} />
        <div className={estilos.par}>
          <Field
            label="Valor da aula (R$) *"
            inputMode="decimal"
            error={errors.valor_aula?.message}
            {...register('valor_aula')}
          />
          <Field
            label="Alertar com saldo abaixo de"
            inputMode="decimal"
            error={errors.limite_alerta?.message}
            {...register('limite_alerta')}
          />
        </div>
        <div className={estilos.aviso}>
          <Check {...register('cobrar_falta')}>
            Falta do aluno desconta crédito (padrão)
          </Check>
        </div>
        <div className={estilos.par}>
          <Field
            label="Data de nascimento"
            type="date"
            {...register('data_nascimento')}
          />
          <Field label="Objetivo das aulas" {...register('objetivo')} />
        </div>
        <Field
          label="Temas e interesses favoritos"
          placeholder="Ex.: dinossauros, espaço"
          {...register('temas_interesses')}
        />
        <Field
          label="Restrições e cuidados"
          placeholder="Ex.: alergias, atenção especial"
          {...register('restricoes')}
        />
        <Field
          as="textarea"
          label="Observações do aluno"
          {...register('observacoes')}
        />

        <h4 className={estilos.secao}>Responsável pagador</h4>
        <Field
          as="select"
          label="Responsável"
          options={opcoesDeResponsavel}
          {...register('responsavel')}
        />
        {existente && (
          <div className={estilos.resumo}>
            {existente.celular
              ? `Celular: ${existente.celular}`
              : 'Sem celular'}
            {existente.email ? ` · ${existente.email}` : ''}
          </div>
        )}
        {escolhido === RESPONSAVEL_NOVO && (
          <>
            <div className={estilos.par}>
              <Field
                label="Nome *"
                error={errors.resp_nome?.message}
                {...register('resp_nome')}
              />
              <Field
                label="Celular (cobrança)"
                inputMode="tel"
                {...register('resp_celular')}
              />
            </div>
            <Field
              label="E-mail"
              type="email"
              autoCapitalize="none"
              {...register('resp_email')}
            />
            <div className={estilos.par}>
              <Field
                label="Forma de pagamento"
                placeholder="Ex.: Pix"
                {...register('resp_forma_pagamento')}
              />
              <Field
                label="Dia de vencimento (1 a 31)"
                inputMode="numeric"
                error={errors.resp_dia_vencimento?.message}
                {...register('resp_dia_vencimento')}
              />
            </div>
            <Field
              label="Observações do responsável"
              {...register('resp_observacoes')}
            />
          </>
        )}

        {erro && (
          <div className={estilos.aviso}>
            <Notice tone="danger">{erro}</Notice>
          </div>
        )}
      </form>
    </Modal>
  )
}
