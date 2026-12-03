import { useState, type FormEvent } from 'react'
import type { AlunoDaLista } from '../../api/alunos'
import {
  useAulasAgendadasDoAlunoNoDia,
  useCriarAula,
  type AulaDaAgenda,
} from '../../api/aulas'
import {
  adicionarDias,
  formatarDiaCurto,
  formatarHora,
  hojeSP,
  instanteSP,
} from '../../lib/datas'
import { mensagemDeErro } from '../../lib/erros'
import { formatarCreditos, lerDecimal } from '../../lib/numeros'
import { Button, Check, Field, Modal, Notice, useToast } from '../../ui'
import estilos from './Agenda.module.css'
import { CamposDeMotivo } from './CamposDeMotivo'
import {
  acharAgendadaNoDia,
  avisoDeDataAntiga,
  MOTIVOS_DE_FALTA,
  motivoDaFalta,
  type MotivoLido,
} from './motivos'
import { MSG_CREDITOS } from './RealizadaModal'

type Modo = 'agendar' | 'passada'
type Resultado = 'realizada' | 'falta_aluno'

export const MSG_FUTURA = 'Uma aula de um dia futuro não pode ser registrada.'
const MSG_DATA = 'Informe a data e a hora da aula.'
const MSG_DURACAO = 'Informe a duração em minutos (maior que zero).'
const MSG_ALUNO = 'Escolha o aluno.'

export interface NovaAulaModalProps {
  alunosAtivos: AlunoDaLista[]
  /** Dia selecionado na agenda: data inicial do formulário. */
  diaInicial: string
  /** Aluno já escolhido (ao abrir pela ficha). */
  alunoInicial?: string
  onClose: () => void
  /** Leva a agenda para o dia da aula criada. */
  onIrParaDia: (data: string) => void
  /** "Registrar nessa aula": abre a janela Realizada da aula que já existe. */
  onRegistrarNessa: (aula: AulaDaAgenda) => void
}

/** "Nova aula": agendar uma aula avulsa ou registrar uma que já aconteceu. */
export function NovaAulaModal({
  alunosAtivos,
  diaInicial,
  alunoInicial,
  onClose,
  onIrParaDia,
  onRegistrarNessa,
}: NovaAulaModalProps) {
  const toast = useToast()
  const criar = useCriarAula()
  const hoje = hojeSP()
  const [modo, setModo] = useState<Modo>('agendar')
  const [alunoId, setAlunoId] = useState(
    alunoInicial ?? alunosAtivos[0]?.id ?? '',
  )
  const [data, setData] = useState(diaInicial)
  const [hora, setHora] = useState('15:00')
  const [duracao, setDuracao] = useState('60')
  const [creditos, setCreditos] = useState('1')
  const [resultado, setResultado] = useState<Resultado>('realizada')
  const [conteudo, setConteudo] = useState('')
  const [motivo, setMotivo] = useState<MotivoLido>({
    quem: '',
    motivo: MOTIVOS_DE_FALTA[0] ?? '',
    detalhe: '',
  })
  const [cobrar, setCobrar] = useState<boolean | null>(null)
  const [erros, setErros] = useState<Record<string, string>>({})
  const [erro, setErro] = useState<string | null>(null)

  const aluno = alunosAtivos.find((a) => a.id === alunoId)
  const cobrarFinal = cobrar ?? aluno?.cobrar_falta ?? false
  const existentes = useAulasAgendadasDoAlunoNoDia(alunoId, data, true)
  const existente = acharAgendadaNoDia(existentes.data ?? [], alunoId, data)
  const avisoAntigo = data ? avisoDeDataAntiga(data, hoje) : null
  const creditosLidos = lerDecimal(creditos)

  function mudarModo(novo: Modo) {
    setModo(novo)
    // aula que já aconteceu não pode ser hoje nem no futuro: começa em ontem
    if (novo === 'passada' && data >= hoje) setData(adicionarDias(hoje, -1))
  }

  function limpar(campo: string) {
    setErros((atuais) => {
      const { [campo]: _, ...resto } = atuais
      return resto
    })
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    const novos: Record<string, string> = {}
    const duracaoMin = lerDecimal(duracao)
    if (!alunoId) novos.aluno = MSG_ALUNO
    if (!data || !hora) novos.data = MSG_DATA
    else if (modo === 'passada' && data > hoje) novos.data = MSG_FUTURA
    if (duracaoMin === null || !Number.isInteger(duracaoMin) || duracaoMin <= 0)
      novos.duracao = MSG_DURACAO
    if (creditosLidos === null || creditosLidos <= 0)
      novos.creditos = MSG_CREDITOS
    setErros(novos)
    if (Object.keys(novos).length > 0 || !aluno) return

    const status = modo === 'agendar' ? 'agendada' : resultado
    try {
      const r = await criar.mutateAsync({
        alunoId,
        dataHora: instanteSP(data, hora),
        duracaoMin: duracaoMin ?? 60,
        creditos: creditosLidos ?? 1,
        status,
        conteudo:
          status === 'realizada' ? conteudo.trim() || undefined : undefined,
        motivo:
          status === 'falta_aluno'
            ? motivoDaFalta(motivo.motivo, motivo.detalhe)
            : undefined,
        cobrarFalta: status === 'falta_aluno' ? cobrarFinal : undefined,
      })
      const dia = formatarDiaCurto(data)
      toast.mostrar(
        status === 'agendada'
          ? `Aula avulsa agendada para ${dia} às ${formatarHora(instanteSP(data, hora))}.`
          : status === 'realizada'
            ? `Aula registrada em ${dia}. Lançamento de ${formatarCreditos(-(creditosLidos ?? 0))} crédito(s). Saldo de ${aluno.nome}: ${formatarCreditos(r.saldo)}.`
            : cobrarFinal
              ? `Falta registrada em ${dia}. Lançamento de ${formatarCreditos(-(creditosLidos ?? 0))} crédito(s).`
              : `Falta registrada em ${dia}, sem desconto de crédito.`,
      )
    } catch (x) {
      setErro(mensagemDeErro(x))
      return
    }
    onIrParaDia(data)
    onClose()
  }

  return (
    <Modal
      aberto
      onClose={onClose}
      title="Nova aula"
      subtitle='Aula fora do horário fixo. Se ela já aconteceu e você esqueceu de cadastrar, escolha "Registrar aula que já aconteceu".'
      footer={
        <>
          <Button onClick={onClose}>Voltar</Button>
          <Button
            type="submit"
            form="form-nova-aula"
            variant="primary"
            disabled={criar.isPending}
          >
            Salvar
          </Button>
        </>
      }
    >
      <form id="form-nova-aula" onSubmit={(e) => void enviar(e)} noValidate>
        <div className={estilos.modo} role="radiogroup" aria-label="Tipo">
          {(
            [
              ['agendar', 'Agendar aula'],
              ['passada', 'Registrar aula que já aconteceu'],
            ] as const
          ).map(([valor, texto]) => (
            <label
              key={valor}
              className={modo === valor ? estilos.modoLigado : undefined}
            >
              <input
                type="radio"
                name="modo"
                checked={modo === valor}
                onChange={() => mudarModo(valor)}
              />
              {texto}
            </label>
          ))}
        </div>
        <Field
          as="select"
          label="Aluno"
          value={alunoId}
          error={erros.aluno}
          onChange={(e) => {
            limpar('aluno')
            setAlunoId(e.target.value)
          }}
          options={alunosAtivos.map((a) => ({ value: a.id, label: a.nome }))}
        />
        <div className={estilos.par}>
          <Field
            label="Data"
            type="date"
            value={data}
            error={erros.data}
            onChange={(e) => {
              limpar('data')
              setData(e.target.value)
            }}
          />
          <Field
            label="Hora"
            type="time"
            value={hora}
            onChange={(e) => {
              limpar('data')
              setHora(e.target.value)
            }}
          />
        </div>
        <div className={estilos.par}>
          <Field
            label="Duração (min)"
            inputMode="numeric"
            value={duracao}
            error={erros.duracao}
            onChange={(e) => {
              limpar('duracao')
              setDuracao(e.target.value)
            }}
          />
          <Field
            label="Créditos"
            inputMode="decimal"
            value={creditos}
            error={erros.creditos}
            onChange={(e) => {
              limpar('creditos')
              setCreditos(e.target.value)
            }}
          />
        </div>

        {existente && aluno && (
          <div className={estilos.mensagem}>
            <Notice
              tone="warn"
              action={
                <Button size="sm" onClick={() => onRegistrarNessa(existente)}>
                  Registrar nessa aula
                </Button>
              }
            >
              {aluno.nome} já tem uma aula agendada em{' '}
              {formatarDiaCurto(existente.data_hora)} às{' '}
              {formatarHora(existente.data_hora)} (
              {existente.horario_id ? 'da série' : 'avulsa'}). Para não
              duplicar, registre nela.
            </Notice>
          </div>
        )}

        {modo === 'passada' && (
          <>
            <Field
              as="select"
              label="O que aconteceu?"
              value={resultado}
              onChange={(e) => setResultado(e.target.value as Resultado)}
              options={[
                { value: 'realizada', label: 'Aula realizada' },
                { value: 'falta_aluno', label: 'Falta do aluno' },
              ]}
            />
            {resultado === 'realizada' ? (
              <Field
                as="textarea"
                label="Resumo do conteúdo (inclua o vocabulário)"
                rows={3}
                value={conteudo}
                onChange={(e) => setConteudo(e.target.value)}
              />
            ) : (
              <>
                <CamposDeMotivo
                  lista={MOTIVOS_DE_FALTA}
                  valor={motivo}
                  onChange={setMotivo}
                />
                <div className={estilos.check}>
                  <Check
                    checked={cobrarFinal}
                    onChange={(e) => setCobrar(e.target.checked)}
                  >
                    Descontar o crédito desta aula
                  </Check>
                </div>
              </>
            )}
            <div className={estilos.mensagem}>
              <Notice tone="info">
                {resultado === 'realizada'
                  ? `Ao salvar, gera lançamento de ${creditosLidos !== null && creditosLidos > 0 ? formatarCreditos(-creditosLidos) : '−N'} crédito(s) para ${aluno?.nome ?? 'o aluno'}, com a data da aula${data ? ` (${formatarDiaCurto(data)})` : ''}.`
                  : 'Falta: o crédito só é descontado se a opção acima estiver marcada.'}
              </Notice>
            </div>
          </>
        )}
        {avisoAntigo && (
          <div className={estilos.mensagem}>
            <Notice tone="warn">{avisoAntigo}</Notice>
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
