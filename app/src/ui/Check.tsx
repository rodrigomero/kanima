import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

export interface CheckProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'children'
> {
  children: ReactNode
}

export const Check = forwardRef<HTMLInputElement, CheckProps>(function Check(
  { children, ...resto },
  ref,
) {
  return (
    <label className="kn-check">
      <input type="checkbox" {...resto} ref={ref} />
      {children}
    </label>
  )
})
