import { useState, type ReactNode } from 'react'
import {
  ActionRow,
  AulaChip,
  Badge,
  Button,
  Card,
  Check,
  Field,
  Modal,
  NavItem,
  Notice,
  Progress,
  SaldoBadge,
  SaldoBox,
  Steps,
  Table,
  Toast,
  useToast,
} from '../../ui'

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 'var(--space-8)' }}>
      <h2
        style={{
          font: 'var(--text-title-section)',
          margin: '0 0 var(--space-3)',
        }}
      >
        {titulo}
      </h2>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--space-3)',
          alignItems: 'flex-start',
        }}
      >
        {children}
      </div>
    </section>
  )
}

function Coluna({
  children,
  largura = 320,
}: {
  children: ReactNode
  largura?: number
}) {
  return <div style={{ width: largura, maxWidth: '100%' }}>{children}</div>
}

/** Página de revisão visual dos componentes (só em desenvolvimento). */
export function Vitrine() {
  const [modalAberto, setModalAberto] = useState(false)
  const toast = useToast()

  return (
    <div
      style={{ padding: 'var(--space-8)', maxWidth: 1100, margin: '0 auto' }}
    >
      <h1
        style={{ font: 'var(--text-title-page)', margin: '0 0 var(--space-6)' }}
      >
        Componentes
      </h1>

      <Secao titulo="Button">
        <Button>Padrão</Button>
        <Button variant="primary">Registrar pagamento</Button>
        <Button variant="danger">Cancelar aula</Button>
        <Button size="sm">Pequeno</Button>
        <Button disabled>Desativado</Button>
        <Button variant="primary" disabled>
          Primário desativado
        </Button>
        <Coluna>
          <Button variant="primary" block>
            Entrar (largura total)
          </Button>
        </Coluna>
      </Secao>

      <Secao titulo="Field e Check">
        <Coluna>
          <Field
            label="Nome"
            placeholder="ex.: Maria"
            hint="Como aparece na agenda."
          />
          <Field label="Senha" type="password" defaultValue="segredo123" />
          <Field
            label="E-mail"
            defaultValue="maria@"
            error="Informe um e-mail válido, como nome@exemplo.com."
          />
          <Field label="Desativado" disabled defaultValue="Não editável" />
        </Coluna>
        <Coluna>
          <Field
            label="Série"
            as="select"
            options={['1º ano', '2º ano', { value: '3', label: '3º ano' }]}
          />
          <Field
            label="Observações"
            as="textarea"
            placeholder="Anotações livres"
          />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Check defaultChecked>Cobrar falta do aluno</Check>
            <Check>Aceito os termos de uso</Check>
          </div>
        </Coluna>
      </Secao>

      <Secao titulo="Badge e SaldoBadge">
        <Badge tone="ok">Realizada</Badge>
        <Badge tone="info">Agendada</Badge>
        <Badge tone="warn">Falta</Badge>
        <Badge tone="danger">Perigo</Badge>
        <Badge tone="plum">Ajuste</Badge>
        <Badge tone="neutral">Cancelada</Badge>
        <SaldoBadge value={3} />
        <SaldoBadge value={0.5} />
        <SaldoBadge value={-1} />
        <SaldoBadge value={1.5} limit={2} />
      </Secao>

      <Secao titulo="Notice">
        <Coluna largura={520}>
          <Notice>Aviso informativo.</Notice>
          <div style={{ height: 'var(--space-3)' }} />
          <Notice tone="warn">
            Esta aula tem mais de 60 dias. Confirme antes de salvar.
          </Notice>
          <div style={{ height: 'var(--space-3)' }} />
          <Notice tone="danger">Usuário ou senha incorretos.</Notice>
          <div style={{ height: 'var(--space-3)' }} />
          <Notice tone="pending" action={<Button size="sm">Ver</Button>}>
            Você tem 5 aulas sem registro.
          </Notice>
        </Coluna>
      </Secao>

      <Secao titulo="Card">
        <Coluna>
          <Card title="Resumo do dia">Conteúdo do cartão.</Card>
        </Coluna>
        <Coluna>
          <Card flush>
            <div style={{ padding: 'var(--space-4)' }}>
              Cartão sem padding (flush).
            </div>
          </Card>
        </Coluna>
      </Secao>

      <Secao titulo="Table">
        <Coluna largura={720}>
          <Table
            columns={[
              { key: 'data', label: 'Data' },
              { key: 'tipo', label: 'Tipo' },
              { key: 'creditos', label: 'Créditos', align: 'right' },
              { key: 'saldo', label: 'Saldo após', align: 'right' },
            ]}
            rows={[
              {
                data: 'Ter, 01/12',
                tipo: <Badge tone="info">Aula</Badge>,
                creditos: '−1',
                saldo: '2',
              },
              {
                data: 'Seg, 30/11',
                tipo: <Badge tone="ok">Pagamento</Badge>,
                creditos: '+4',
                saldo: '3',
              },
              {
                data: 'Sex, 27/11',
                tipo: <Badge tone="plum">Ajuste</Badge>,
                creditos: '−1',
                saldo: '−1',
              },
            ]}
            onRowClick={() => toast.mostrar('Linha clicada')}
          />
        </Coluna>
      </Secao>

      <Secao titulo="Modal">
        <Button onClick={() => setModalAberto(true)}>Abrir modal</Button>
        <Modal
          aberto={modalAberto}
          onClose={() => setModalAberto(false)}
          title="Registrar pagamento"
          subtitle="Maria Souza · saldo atual 2 crédito(s)"
          footer={
            <>
              <Button onClick={() => setModalAberto(false)}>Voltar</Button>
              <Button variant="primary" onClick={() => setModalAberto(false)}>
                Registrar pagamento
              </Button>
            </>
          }
        >
          <Field label="Valor pago" placeholder="R$ 0,00" />
          <Field
            label="Créditos"
            placeholder="ex.: 4"
            hint="Quantos créditos esse pagamento vale."
          />
        </Modal>
      </Secao>

      <Secao titulo="Toast">
        <Toast>Pagamento registrado.</Toast>
        <Button onClick={() => toast.mostrar('Aula registrada.')}>
          Mostrar toast global (some em 4 s)
        </Button>
      </Secao>

      <Secao titulo="AulaChip">
        <Coluna largura={200}>
          <AulaChip time="14:00" name="Maria" detail="Dinossauros" color={1} />
          <AulaChip time="15:00" name="João" color={2} status="realizada" />
          <AulaChip time="16:00" name="Ana" color={3} status="falta_aluno" />
          <AulaChip time="17:00" name="Pedro" color={4} status="cancelada" />
          <AulaChip time="18:00" name="Lia" color={6} status="remarcada" />
          <AulaChip time="09:00" name="Davi" color={8} pending />
        </Coluna>
      </Secao>

      <Secao titulo="NavItem">
        <Coluna largura={190}>
          <NavItem to="/agenda">Agenda</NavItem>
          <NavItem to="/notificacoes" badge={5}>
            Notificações
          </NavItem>
          <NavItem to="/_componentes">Item ativo</NavItem>
          <NavItem to="/alunos">Alunos</NavItem>
        </Coluna>
      </Secao>

      <Secao titulo="ActionRow">
        <Coluna largura={640}>
          <ActionRow
            tone="pending"
            badge="Sem registro"
            title="Maria · Seg, 30/11 14:00"
            meta="Aula passada sem registro"
          >
            <Button size="sm" variant="primary">
              Registrar
            </Button>
            <Button size="sm">Falta</Button>
          </ActionRow>
          <ActionRow
            tone="danger"
            badge="Saldo negativo"
            title="João"
            meta="Devendo 1 aula"
          >
            <Button size="sm">Registrar pagamento</Button>
          </ActionRow>
          <ActionRow
            tone="info"
            badge="Aniversário"
            title="Ana faz 8 anos em 10/12"
          />
        </Coluna>
      </Secao>

      <Secao titulo="Progress e Steps">
        <Coluna>
          <Progress value={0} />
          <Progress value={0.4} />
          <Progress value={1} />
        </Coluna>
        <Coluna largura={480}>
          <Steps
            steps={[
              { done: true, title: 'Criar a conta' },
              {
                title: 'Cadastrar o primeiro aluno',
                description: 'Nome, valor da aula e responsável.',
                action: (
                  <Button size="sm" variant="primary">
                    Cadastrar
                  </Button>
                ),
              },
              { title: 'Criar um horário fixo' },
            ]}
          />
        </Coluna>
      </Secao>

      <Secao titulo="SaldoBox">
        <SaldoBox value={3} />
        <SaldoBox value={0.5} />
        <SaldoBox value={-1.5} />
      </Secao>
    </div>
  )
}
