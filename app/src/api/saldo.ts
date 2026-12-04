import { supabase } from '../lib/supabase'

/** Saldo atual do aluno, lido da view `saldo_aluno` (nunca calculado no front). */
export async function lerSaldo(alunoId: string): Promise<number> {
  const { data, error } = await supabase
    .from('saldo_aluno')
    .select('saldo')
    .eq('aluno_id', alunoId)
    .maybeSingle()
  if (error) throw error
  return Number(data?.saldo ?? 0)
}
