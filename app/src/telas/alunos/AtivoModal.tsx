import { useState } from 'react'
import { useAtualizarAluno } from '../../api/alunos'
import { mensagemDeErro } from '../../lib/erros'
import { Button, Modal, Notice, useToast } from '../../ui'
import estilos from './Alunos.module.css'

/** Confirma e desativa (ou reativa) um aluno. Usada na ficha e na lista. */
export function AtivoModal({
  aluno,
  onClose,
}: {
  aluno: { id: string; nome: string; ativo: boolean }
  onClose: () => void
}) {
  const toast = useToast()
  const atualizar = useAtualizarAluno()
  const [erro, setErro] = useState<string | null>(null)

  async function alternar() {
    setErro(null)
    try {
      await atualizar.mutateAsync({ id: aluno.id, ativo: !aluno.ativo })
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    toast.mostrar(
      aluno.ativo
        ? 'Aluno desativado. O histórico foi mantido.'
        : 'Aluno reativado.',
    )
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title={aluno.ativo ? 'Desativar aluno?' : 'Reativar aluno?'}
      subtitle={aluno.nome}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            variant={aluno.ativo ? 'danger' : 'primary'}
            disabled={atualizar.isPending}
            onClick={() => void alternar()}
          >
            {aluno.ativo ? 'Desativar' : 'Reativar'}
          </Button>
        </>
      }
    >
      <Notice tone="info">
        {aluno.ativo
          ? 'O histórico e o saldo são mantidos. Os horários fixos deixam de gerar aulas novas e o aluno sai da lista de ativos (aparece no filtro "Inativos").'
          : 'O aluno volta para a lista e os horários fixos vigentes voltam a gerar aulas.'}
      </Notice>
      {erro && (
        <div className={estilos.erro}>
          <Notice tone="danger">{erro}</Notice>
        </div>
      )}
    </Modal>
  )
}
