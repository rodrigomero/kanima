import type { ReactNode } from 'react'
import { cx } from './cx'
import { Progress } from './Progress'

export interface Passo {
  done?: boolean
  title: string
  description?: string
  action?: ReactNode
}

export function Steps({ steps }: { steps: Passo[] }) {
  const feitos = steps.filter((s) => s.done).length
  return (
    <div className="kn-steps">
      <Progress
        value={steps.length ? feitos / steps.length : 0}
        label="Progresso do guia"
      />
      {steps.map((s) => (
        <div key={s.title} className={cx('kn-step', s.done && 'kn-step--done')}>
          <span className="kn-step__dot" aria-hidden="true">
            {s.done ? '✓' : ''}
          </span>
          <div className="kn-step__tx">
            {s.title}
            {s.description && <small>{s.description}</small>}
          </div>
          {s.done ? <span className="kn-step__ok">Feito</span> : s.action}
        </div>
      ))}
    </div>
  )
}
