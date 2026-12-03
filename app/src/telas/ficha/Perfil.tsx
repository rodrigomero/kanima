import { Edit, Mail, WarningTriangle, Whatsapp } from 'iconoir-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { FichaDoAluno } from '../../api/ficha'
import { linkDoWhatsapp } from '../../lib/contato'
import { corDoAluno } from '../../lib/cores'
import { calcularIdade, formatarData } from '../../lib/datas'
import { formatarCreditos, formatarReais } from '../../lib/numeros'
import { Badge, Button } from '../../ui'
import { MenuDeAcoes } from '../alunos/MenuDeAcoes'
import { separarTemas, textoDoAniversario } from './aulas'
import estilos from './Ficha.module.css'

const preenchido = (v: string | null | undefined): v is string =>
  !!v && v.trim() !== ''

export interface PerfilProps {
  ficha: FichaDoAluno
  hoje: string
  /** Outros alunos do mesmo responsável. */
  irmaos: { id: string; nome: string }[]
  onEditar: () => void
  onEditarResponsavel: () => void
  onAtivo: () => void
}

/** Coluna "Sobre o aluno": quem é, cuidados, o que levar para a aula, responsável e combinado. */
export function Perfil({
  ficha,
  hoje,
  irmaos,
  onEditar,
  onEditarResponsavel,
  onAtivo,
}: PerfilProps) {
  const [maisDados, setMaisDados] = useState(false)
  const cor = corDoAluno(ficha.id)
  const r = ficha.responsavel
  const zap = linkDoWhatsapp(r?.celular)
  const temas = separarTemas(ficha.temas_interesses)

  const nascimento = ficha.data_nascimento
  const linha1 = [ficha.serie, ficha.escola].filter(preenchido).join(' · ')
  const linha2 = [
    nascimento ? `${calcularIdade(nascimento, hoje)} anos` : null,
    nascimento ? textoDoAniversario(nascimento, hoje) : null,
    ficha.data_vinculo ? `desde ${formatarData(ficha.data_vinculo)}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const candidatos: [string, string | null][] = [
    ['Objetivo', ficha.objetivo],
    ['Local', ficha.endereco],
    ['Contato do aluno', ficha.contato],
    ['Observações', ficha.observacoes],
  ]
  const paraAsAulas = candidatos.filter((par): par is [string, string] =>
    preenchido(par[1]),
  )

  return (
    <aside
      className={`${estilos.perfil} ${maisDados ? estilos.perfilAberto : ''}`}
      aria-label={`Sobre ${ficha.nome}`}
    >
      <div className={estilos.quem}>
        <div className={estilos.identidade}>
          <span
            className={estilos.avatar}
            style={{
              color: `var(--aluno-${cor})`,
              background: `var(--aluno-${cor}-soft)`,
              borderColor: `var(--aluno-${cor})`,
            }}
            aria-hidden="true"
          >
            {ficha.nome.trim().charAt(0).toUpperCase()}
          </span>
          <div className={estilos.nomeEMeta}>
            <div className={estilos.linhaDoNome}>
              <h1 className={estilos.nome}>{ficha.nome}</h1>
              <Badge tone={ficha.ativo ? 'ok' : 'neutral'}>
                {ficha.ativo ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
            {linha1 && <div className={estilos.meta}>{linha1}</div>}
            {linha2 && <div className={estilos.meta}>{linha2}</div>}
          </div>
        </div>

        {preenchido(ficha.restricoes) && (
          <div className={estilos.cuidados} role="note">
            <WarningTriangle aria-hidden="true" />
            <div>
              <b>Cuidados:</b> {ficha.restricoes}
            </div>
          </div>
        )}

        <div className={estilos.acoesDoPerfil}>
          <Button size="sm" icon={<Edit />} onClick={onEditar}>
            Editar dados
          </Button>
          <MenuDeAcoes
            rotulo={`Mais ações para ${ficha.nome}`}
            acoes={[
              {
                rotulo: ficha.ativo ? 'Desativar aluno' : 'Reativar aluno',
                perigo: ficha.ativo,
                onSelecionar: onAtivo,
              },
            ]}
          />
        </div>
      </div>

      <section className={`${estilos.bloco} ${estilos.blocoAulas}`}>
        <h2 className={estilos.tituloDoBloco}>Para as aulas</h2>
        {temas.length > 0 && (
          <ul className={estilos.temas} aria-label="Temas e interesses">
            {temas.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
        {paraAsAulas.map(([rotulo, valor]) => (
          <div key={rotulo} className={estilos.dado}>
            <span>{rotulo}</span>
            {valor}
          </div>
        ))}
        {temas.length === 0 && paraAsAulas.length === 0 && (
          <p className={estilos.dadoVazio}>
            Sem temas, objetivo ou local. Use “Editar dados” para anotar.
          </p>
        )}
      </section>

      <section className={`${estilos.bloco} ${estilos.blocoResponsavel}`}>
        <h2 className={estilos.tituloDoBloco}>
          Responsável pagador
          {r && (
            <button
              type="button"
              className={estilos.linkBotao}
              onClick={onEditarResponsavel}
            >
              Editar<span className={estilos.oculto}> responsável</span>
            </button>
          )}
        </h2>
        {r ? (
          <>
            <div className={estilos.nomeDoResponsavel}>{r.nome}</div>
            <div className={estilos.dado}>
              {[
                r.celular,
                r.forma_pagamento,
                r.dia_vencimento ? `vence dia ${r.dia_vencimento}` : null,
              ]
                .filter(Boolean)
                .join(' · ') || 'Sem celular nem combinado de pagamento'}
            </div>
            {(zap || r.email) && (
              <div className={estilos.contatos}>
                {zap && (
                  <a
                    className={`kn-btn kn-btn--sm kn-btn--icone ${estilos.zap}`}
                    href={zap}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`WhatsApp de ${r.nome}`}
                  >
                    <Whatsapp aria-hidden="true" />
                    WhatsApp
                  </a>
                )}
                {r.email && (
                  <a
                    className="kn-btn kn-btn--sm kn-btn--icone"
                    href={`mailto:${r.email}`}
                    aria-label={`E-mail de ${r.nome}`}
                  >
                    <Mail aria-hidden="true" />
                    E-mail
                  </a>
                )}
              </div>
            )}
            {preenchido(r.observacoes) && (
              <div className={estilos.dado}>
                <span>Observações</span>
                {r.observacoes}
              </div>
            )}
            {irmaos.length > 0 && (
              <div className={estilos.irmaos}>
                Também paga por:{' '}
                {irmaos.map((i, n) => (
                  <span key={i.id}>
                    {n > 0 && ', '}
                    <Link to={`/alunos/${i.id}`}>{i.nome}</Link>
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className={estilos.dadoVazio}>Sem responsável (aluno adulto).</p>
        )}
      </section>

      <section className={`${estilos.bloco} ${estilos.blocoCombinado}`}>
        <h2 className={estilos.tituloDoBloco}>Combinado</h2>
        <div className={estilos.dado}>
          <span>Valor da aula</span>
          {formatarReais(ficha.valor_aula)}
        </div>
        <div className={estilos.dado}>
          <span>Falta</span>
          {ficha.cobrar_falta ? 'Desconta crédito' : 'Não desconta crédito'}
        </div>
        <div className={estilos.dado}>
          <span>Aviso de saldo</span>
          Abaixo de {formatarCreditos(ficha.limite_alerta)}{' '}
          {Number(ficha.limite_alerta) < 2 ? 'crédito' : 'créditos'}
        </div>
      </section>

      <button
        type="button"
        className={estilos.maisDados}
        aria-expanded={maisDados}
        onClick={() => setMaisDados((v) => !v)}
      >
        {maisDados ? 'Menos dados' : 'Mais dados do aluno'}
      </button>
    </aside>
  )
}
