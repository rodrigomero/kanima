import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useSalvarResponsavel, type Responsavel } from '../../api/alunos'
import { mensagemDeErro } from '../../lib/erros'
import { Button, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Ficha.module.css'

const texto = z.string().trim()
const esquema = z.object({
  nome: texto.min(1, 'Informe o nome do responsável.'),
  celular: texto,
  email: texto,
  forma_pagamento: texto,
  dia_vencimento: texto.refine(
    (v) =>
      v === '' || (/^\d{1,2}$/.test(v) && Number(v) >= 1 && Number(v) <= 31),
    'Informe um dia de 1 a 31.',
  ),
  observacoes: texto,
})
type Dados = z.infer<typeof esquema>
const nulo = (v: string) => (v === '' ? null : v)

/** Edita os dados de um responsável já cadastrado. */
export function ResponsavelModal({
  responsavel,
  onClose,
}: {
  responsavel: Responsavel
  onClose: () => void
}) {
  const toast = useToast()
  const salvar = useSalvarResponsavel()
  const [erro, setErro] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: {
      nome: responsavel.nome,
      celular: responsavel.celular ?? '',
      email: responsavel.email ?? '',
      forma_pagamento: responsavel.forma_pagamento ?? '',
      dia_vencimento: responsavel.dia_vencimento
        ? String(responsavel.dia_vencimento)
        : '',
      observacoes: responsavel.observacoes ?? '',
    },
  })

  async function enviar(d: Dados) {
    setErro(null)
    try {
      await salvar.mutateAsync({
        id: responsavel.id,
        nome: d.nome,
        celular: nulo(d.celular),
        email: nulo(d.email),
        forma_pagamento: nulo(d.forma_pagamento),
        dia_vencimento:
          d.dia_vencimento === '' ? null : Number(d.dia_vencimento),
        observacoes: nulo(d.observacoes),
      })
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    toast.mostrar('Responsável atualizado.')
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title="Editar responsável"
      subtitle="A mudança vale para todos os alunos que ele paga."
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-responsavel"
            variant="primary"
            disabled={isSubmitting}
          >
            Salvar
          </Button>
        </>
      }
    >
      <form
        id="form-responsavel"
        onSubmit={(e) => void handleSubmit(enviar)(e)}
        noValidate
      >
        <div className={estilos.par}>
          <Field
            label="Nome *"
            error={errors.nome?.message}
            {...register('nome')}
          />
          <Field
            label="Celular (cobrança)"
            inputMode="tel"
            {...register('celular')}
          />
        </div>
        <Field
          label="E-mail"
          type="email"
          autoCapitalize="none"
          {...register('email')}
        />
        <div className={estilos.par}>
          <Field
            label="Forma de pagamento"
            placeholder="Ex.: Pix"
            {...register('forma_pagamento')}
          />
          <Field
            label="Dia de vencimento (1 a 31)"
            inputMode="numeric"
            error={errors.dia_vencimento?.message}
            {...register('dia_vencimento')}
          />
        </div>
        <Field
          label="Observações do responsável"
          {...register('observacoes')}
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
