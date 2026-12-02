import { zodResolver } from '@hookform/resolvers/zod'
import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { AlunoDaLista } from '../../api/alunos'
import {
  useAlterarHorario,
  useCriarHorarios,
  type HorarioDaLista,
} from '../../api/horarios'
import { hojeSP } from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { formatarCreditos, lerDecimal } from '../../lib/numeros'
import { Button, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Horarios.module.css'
import {
  esquemaNovoHorario,
  MSG_DIA,
  MSG_DIAS,
  type DadosDoHorario,
} from './esquemas'
import {
  acharConflitos,
  nomeDoDia,
  textoDosCreditosSugeridos,
  textoDoConflito,
  sugerirCreditosDaDuracao,
} from './regras'

const ORDEM_DOS_DIAS = [1, 2, 3, 4, 5, 6, 0]

export interface HorarioModalProps {
  /** Horário em edição; ausente = novo horário. */
  horario?: HorarioDaLista
  alunosAtivos: AlunoDaLista[]
  todosOsHorarios: HorarioDaLista[]
  /** Aluno já escolhido no filtro da tela. */
  alunoInicial?: string
  /** Aulas futuras agendadas do horário (só na edição). */
  aulasFuturas: number
  onClose: () => void
}

/** Novo horário (vários dias de uma vez) ou edição de um horário (um dia só). */
export function HorarioModal({
  horario,
  alunosAtivos,
  todosOsHorarios,
  alunoInicial,
  aulasFuturas,
  onClose,
}: HorarioModalProps) {
  const toast = useToast()
  const criar = useCriarHorarios()
  const alterar = useAlterarHorario()
  const editando = !!horario
  const [erro, setErro] = useState<string | null>(null)
  const [erroDias, setErroDias] = useState<string | null>(null)
  const [alunoId, setAlunoId] = useState(
    horario?.aluno_id ?? alunoInicial ?? alunosAtivos[0]?.id ?? '',
  )
  const [dias, setDias] = useState<number[]>(
    horario ? [horario.dia_semana] : [],
  )
  const creditosEditados = useRef(editando)
  const hoje = hojeSP()
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DadosDoHorario>({
    resolver: zodResolver(esquemaNovoHorario),
    defaultValues: {
      hora: horario ? horario.hora_inicio.slice(0, 5) : '15:00',
      duracao: String(horario?.duracao_min ?? 60),
      creditos: formatarCreditos(horario?.creditos ?? 1),
      vigenteDe: horario?.vigente_de ?? hoje,
      vigenteAte: horario?.vigente_ate ?? '',
    },
  })
  const [hora, duracao] = useWatch({ control, name: ['hora', 'duracao'] })
  const campoDuracao = register('duracao')
  const campoCreditos = register('creditos')

  const duracaoLida = lerDecimal(duracao)
  const conflitos =
    hora && duracaoLida !== null && duracaoLida > 0
      ? dias.flatMap((dia) =>
          acharConflitos(
            todosOsHorarios,
            { dia, hora, duracaoMin: duracaoLida },
            hoje,
            horario?.id,
          ).map((c) => textoDoConflito(dia, hora, c)),
        )
      : []

  function alternarDia(dia: number) {
    setErroDias(null)
    setDias((atuais) =>
      editando
        ? [dia]
        : atuais.includes(dia)
          ? atuais.filter((d) => d !== dia)
          : [...atuais, dia],
    )
  }

  async function enviar(dados: DadosDoHorario) {
    setErro(null)
    if (dias.length === 0) {
      setErroDias(editando ? MSG_DIA : MSG_DIAS)
      return
    }
    const duracaoMin = lerDecimal(dados.duracao) ?? 0
    const creditos = lerDecimal(dados.creditos) ?? 0
    try {
      if (horario) {
        const ajustadas = await alterar.mutateAsync({
          horarioId: horario.id,
          dia: dias[0] ?? horario.dia_semana,
          horaInicio: dados.hora,
          duracaoMin,
          creditos,
        })
        toast.mostrar(
          `Horário atualizado. ${ajustadas} aula(s) futura(s) ajustada(s).`,
        )
      } else {
        const criados = await criar.mutateAsync({
          alunoId,
          dias: [...dias].sort(
            (a, b) => ORDEM_DOS_DIAS.indexOf(a) - ORDEM_DOS_DIAS.indexOf(b),
          ),
          horaInicio: dados.hora,
          duracaoMin,
          creditos,
          vigenteDe: dados.vigenteDe,
          vigenteAte: dados.vigenteAte || null,
        })
        const nome = alunosAtivos.find((a) => a.id === alunoId)?.nome ?? ''
        toast.mostrar(
          `${criados.length} horário(s) criado(s) para ${nome}. A agenda já tem as aulas das próximas 4 semanas.`,
        )
      }
    } catch (e) {
      setErro(mensagemDeErro(e))
      return
    }
    onClose()
  }

  const nomeDoAluno = horario?.aluno.nome ?? ''
  return (
    <Modal
      aberto
      onClose={onClose}
      title={editando ? 'Editar horário fixo' : 'Novo horário fixo'}
      subtitle={
        editando
          ? `${nomeDoAluno} · a mudança vale só para as aulas futuras ainda agendadas.`
          : 'Toda semana, no mesmo dia e hora.'
      }
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-horario"
            variant="primary"
            disabled={isSubmitting}
          >
            Salvar
          </Button>
        </>
      }
    >
      <form
        id="form-horario"
        onSubmit={(e) => void handleSubmit(enviar)(e)}
        noValidate
      >
        <Field
          as="select"
          label="Aluno"
          value={alunoId}
          disabled={editando}
          onChange={(e) => setAlunoId(e.target.value)}
          options={
            editando
              ? [{ value: horario.aluno_id, label: nomeDoAluno }]
              : alunosAtivos.map((a) => ({ value: a.id, label: a.nome }))
          }
        />
        <fieldset className={estilos.dias}>
          <legend className={estilos.diasLegenda}>
            {editando ? 'Dia da semana' : 'Dias da semana (pode marcar vários)'}
          </legend>
          <div className={estilos.diasLista}>
            {ORDEM_DOS_DIAS.map((dia) => {
              const marcado = dias.includes(dia)
              return (
                <label
                  key={dia}
                  className={`${estilos.pilula} ${marcado ? estilos.pilulaOn : ''}`}
                >
                  <input
                    type={editando ? 'radio' : 'checkbox'}
                    name="dia"
                    value={dia}
                    checked={marcado}
                    onChange={() => alternarDia(dia)}
                  />
                  {nomeDoDia(dia)}
                </label>
              )
            })}
          </div>
          {erroDias && (
            <div className={estilos.erroDias} role="alert">
              {erroDias}
            </div>
          )}
        </fieldset>
        <div className={estilos.par}>
          <Field
            label="Hora de início"
            type="time"
            error={errors.hora?.message}
            {...register('hora')}
          />
          <Field
            label="Duração (min)"
            inputMode="numeric"
            error={errors.duracao?.message}
            {...campoDuracao}
            onChange={(e) => {
              void campoDuracao.onChange(e)
              if (!creditosEditados.current) {
                const minutos = lerDecimal(e.target.value)
                setValue(
                  'creditos',
                  minutos !== null && minutos > 0
                    ? textoDosCreditosSugeridos(minutos)
                    : '',
                )
              }
            }}
          />
        </div>
        <div className={estilos.par}>
          <Field
            label="Créditos por aula"
            hint={`Sugestão pela duração: ${formatarCreditos(sugerirCreditosDaDuracao(duracaoLida ?? 60))}.`}
            inputMode="decimal"
            error={errors.creditos?.message}
            {...campoCreditos}
            onChange={(e) => {
              creditosEditados.current = true
              void campoCreditos.onChange(e)
            }}
          />
          <Field
            label="Vigente desde"
            type="date"
            disabled={editando}
            error={errors.vigenteDe?.message}
            {...register('vigenteDe')}
          />
        </div>
        {!editando && (
          <Field
            label="Vigente até (opcional)"
            type="date"
            error={errors.vigenteAte?.message}
            {...register('vigenteAte')}
          />
        )}
        {(conflitos.length > 0 || editando) && (
          <div className={estilos.mensagem}>
            {conflitos.map((c) => (
              <Notice key={c} tone="warn">
                {c}
              </Notice>
            ))}
            {editando && (
              <Notice tone="info">
                {aulasFuturas} aula(s) futura(s) agendada(s) serão ajustadas.
                Aulas realizadas, canceladas, com falta ou remarcadas não mudam.
              </Notice>
            )}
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
