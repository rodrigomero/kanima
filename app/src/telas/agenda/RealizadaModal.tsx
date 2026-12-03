import { useState, type FormEvent } from 'react'
import type { AlunoDaLista } from '../../api/alunos'
import { useRegistrarAula, type AulaDaAgenda } from '../../api/aulas'
import { mensagemDeErro } from '../../lib/erros'
import {
  formatarCreditos,
  lerDecimal,
  subtrairCreditos,
} from '../../lib/numeros'
import { Button, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Agenda.module.css'
import { quandoDaAula } from './cabecalho'

export const MSG_CREDITOS = 'Informe os créditos da aula (maior que zero).'

export interface JanelaDaAulaProps {
  aula: AulaDaAgenda
  aluno: AlunoDaLista
  onClose: () => void
}

/** "Realizada": resumo do conteúdo e créditos (sem jogo nem observação). */
export function RealizadaModal({ aula, aluno, onClose }: JanelaDaAulaProps) {
  const toast = useToast()
  const registrar = useRegistrarAula()
  const [conteudo, setConteudo] = useState('')
  const [creditos, setCreditos] = useState(formatarCreditos(aula.creditos))
  const [erroDeCampo, setErroDeCampo] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const lidos = lerDecimal(creditos)
  const valido = lidos !== null && lidos > 0
  // Só a pré-visualização: o saldo de verdade vem do banco depois de salvar.
  const previa = valido
    ? `Ao salvar, o sistema gera um lançamento de ${formatarCreditos(-lidos)} crédito(s) para ${aluno.nome}. O saldo passa de ${formatarCreditos(aluno.saldo)} para ${formatarCreditos(subtrairCreditos(aluno.saldo, lidos))}.`
    : 'Informe os créditos da aula para ver o lançamento que será gerado.'

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!valido) {
      setErroDeCampo(MSG_CREDITOS)
      return
    }
    try {
      const r = await registrar.mutateAsync({
        aulaId: aula.id,
        alunoId: aluno.id,
        status: 'realizada',
        conteudo: conteudo.trim() || undefined,
        creditos: lidos,
      })
      toast.mostrar(
        `Aula salva. Lançamento de ${formatarCreditos(-lidos)} crédito(s). Saldo de ${aluno.nome}: ${formatarCreditos(r.saldo)}.`,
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
      title={`Registrar aula · ${aluno.nome}`}
      subtitle={`${quandoDaAula(aula)} · ${aula.duracao_min ?? 60} min`}
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-realizada"
            variant="primary"
            disabled={registrar.isPending}
          >
            Salvar aula
          </Button>
        </>
      }
    >
      <form id="form-realizada" onSubmit={(e) => void enviar(e)} noValidate>
        <Field
          as="textarea"
          label="Resumo do conteúdo (inclua o vocabulário)"
          placeholder="Ex.: Dinossauros: herbivore, carnivore, meteor, extinction."
          rows={4}
          value={conteudo}
          onChange={(e) => setConteudo(e.target.value)}
        />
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
        <div className={estilos.mensagem}>
          <Notice tone="info">{previa}</Notice>
          {erro && <Notice tone="danger">{erro}</Notice>}
        </div>
      </form>
    </Modal>
  )
}
