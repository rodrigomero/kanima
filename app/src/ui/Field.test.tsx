import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { Button } from './Button'
import { Field } from './Field'

function Formulario({ aoEnviar }: { aoEnviar: (v: unknown) => void }) {
  const { register, handleSubmit } = useForm({
    defaultValues: { nome: '', serie: '2', obs: '' },
  })
  return (
    <form onSubmit={handleSubmit(aoEnviar)}>
      <Field label="Nome" {...register('nome')} />
      <Field
        label="Série"
        as="select"
        options={['1', '2']}
        {...register('serie')}
      />
      <Field label="Obs" as="textarea" {...register('obs')} />
      <Button type="submit">Enviar</Button>
    </form>
  )
}

describe('Field', () => {
  it('liga rótulo e campo, mostra dica e erro acessível', () => {
    const { rerender } = render(
      <Field label="E-mail" hint="Usado para entrar." />,
    )
    const campo = screen.getByLabelText('E-mail')
    expect(campo).toHaveAccessibleDescription('Usado para entrar.')
    rerender(<Field label="E-mail" error="Informe um e-mail válido." />)
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Informe um e-mail válido.',
    )
    expect(screen.getByLabelText('E-mail')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  it('funciona com o register do React Hook Form (input, select e textarea)', async () => {
    const user = userEvent.setup()
    const aoEnviar = vi.fn()
    render(<Formulario aoEnviar={aoEnviar} />)
    await user.type(screen.getByLabelText('Nome'), 'Maria')
    await user.selectOptions(screen.getByLabelText('Série'), '1')
    await user.type(screen.getByLabelText('Obs'), 'ok')
    await user.click(screen.getByRole('button', { name: 'Enviar' }))
    expect(aoEnviar).toHaveBeenCalledWith(
      { nome: 'Maria', serie: '1', obs: 'ok' },
      expect.anything(),
    )
  })
})
