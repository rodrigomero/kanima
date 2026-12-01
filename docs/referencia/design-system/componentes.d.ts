export interface ButtonProps { variant?: 'primary' | 'danger'; size?: 'sm'; block?: boolean; disabled?: boolean; type?: 'button' | 'submit'; onClick?: () => void; children: any }
export interface FieldProps { label?: string; as?: 'input' | 'textarea' | 'select'; type?: string; options?: (string | { value: string; label: string })[]; value?: string; defaultValue?: string; placeholder?: string; hint?: string; error?: string; disabled?: boolean; onChange?: (e: any) => void }
export interface CheckProps { checked?: boolean; defaultChecked?: boolean; onChange?: (e: any) => void; children: any }
export interface BadgeProps { tone?: 'ok' | 'warn' | 'danger' | 'info' | 'plum' | 'neutral'; children: any }
export interface SaldoBadgeProps { value: number; limit?: number }
export interface NoticeProps { tone?: 'info' | 'warn' | 'danger' | 'pending'; action?: any; children: any }
export interface CardProps { title?: string; flush?: boolean; children: any }
export interface TableProps { columns: { key: string; label: string; align?: 'right' }[]; rows: Record<string, any>[]; onRowClick?: (row: any) => void }
export interface ModalProps { title: string; subtitle?: string; footer?: any; inline?: boolean; children: any }
export interface ToastProps { children: any }
export interface AulaChipProps { time: string; name: string; detail?: string; color?: number; status?: 'agendada' | 'realizada' | 'cancelada' | 'falta_aluno' | 'remarcada'; pending?: boolean; onClick?: () => void }
export interface NavItemProps { active?: boolean; badge?: number | string; onClick?: () => void; children: any }
export interface ActionRowProps { tone?: 'pending' | 'danger' | 'info'; badge?: string; title: string; meta?: string; children?: any }
export interface StepsProps { steps: { done?: boolean; title: string; description?: string; action?: any }[] }
export interface SaldoBoxProps { value: number; limit?: number; children?: any }
