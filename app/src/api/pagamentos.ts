import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Database } from '../types/database'
import type { LinhaDoExtrato } from './ficha'

export type LinhaDeDiferenca =
  Database['public']['Functions']['relatorio_diferenca']['Returns'][number]
export type LinhaDeReceita =
  Database['public']['Functions']['receita_mensal']['Returns'][number]

/** Totais do período. Vêm do banco (funções de relatório), nunca somados no front. */
export interface TotaisDePagamentos {
  recebido: number
  esperado: number
  diferenca: number
}

export const chavesDeRelatorios = {
  pagamentos: (inicio: string, fim: string, alunoId: string) =>
    ['pagamentos', inicio, fim, alunoId] as const,
  totais: (inicio: string, fim: string, alunoId: string) =>
    ['relatorio-totais', inicio, fim, alunoId] as const,
  diferenca: (inicio: string, fim: string) =>
    ['relatorio-diferenca', inicio, fim] as const,
  receita: (inicio: string, fim: string) =>
    ['relatorio-receita', inicio, fim] as const,
}

/** Relatório de diferença por aluno (pagamentos não estornados do período). */
export function useRelatorioDiferenca(
  inicio: string | null,
  fim: string | null,
) {
  return useQuery({
    queryKey: chavesDeRelatorios.diferenca(inicio ?? '', fim ?? ''),
    enabled: !!inicio && !!fim,
    queryFn: async (): Promise<LinhaDeDiferenca[]> => {
      const { data, error } = await supabase.rpc('relatorio_diferenca', {
        p_inicio: inicio ?? '',
        p_fim: fim ?? '',
      })
      if (error) throw error
      return data
    },
  })
}

/** Receita por mês (pagamentos não estornados do período). */
export function useReceitaMensal(inicio: string | null, fim: string | null) {
  return useQuery({
    queryKey: chavesDeRelatorios.receita(inicio ?? '', fim ?? ''),
    enabled: !!inicio && !!fim,
    queryFn: async (): Promise<LinhaDeReceita[]> => {
      const { data, error } = await supabase.rpc('receita_mensal', {
        p_inicio: inicio ?? '',
        p_fim: fim ?? '',
      })
      if (error) throw error
      return data
    },
  })
}

/**
 * Cartões da tela Pagamentos: sem aluno, a linha do mês em `receita_mensal`;
 * com aluno, a linha dele em `relatorio_diferenca`. Sem pagamentos, tudo zero.
 */
export function useTotaisDePagamentos(
  inicio: string,
  fim: string,
  alunoId: string,
) {
  return useQuery({
    queryKey: chavesDeRelatorios.totais(inicio, fim, alunoId),
    queryFn: async (): Promise<TotaisDePagamentos> => {
      if (alunoId) {
        const { data, error } = await supabase.rpc('relatorio_diferenca', {
          p_inicio: inicio,
          p_fim: fim,
        })
        if (error) throw error
        const linha = data.find((r) => r.aluno_id === alunoId)
        return {
          recebido: Number(linha?.valor_recebido ?? 0),
          esperado: Number(linha?.valor_esperado ?? 0),
          diferenca: Number(linha?.diferenca ?? 0),
        }
      }
      const { data, error } = await supabase.rpc('receita_mensal', {
        p_inicio: inicio,
        p_fim: fim,
      })
      if (error) throw error
      const linha = data[0]
      return {
        recebido: Number(linha?.valor_recebido ?? 0),
        esperado: Number(linha?.valor_esperado ?? 0),
        diferenca: Number(linha?.diferenca ?? 0),
      }
    },
  })
}

/** Pagamentos do período (view `extrato_aluno`), do mais recente ao mais antigo. */
export function usePagamentosDoPeriodo(
  inicio: string,
  fim: string,
  alunoId: string,
) {
  return useQuery({
    queryKey: chavesDeRelatorios.pagamentos(inicio, fim, alunoId),
    queryFn: async (): Promise<LinhaDoExtrato[]> => {
      let consulta = supabase
        .from('extrato_aluno')
        .select('*')
        .eq('tipo', 'pagamento')
        .gte('data', inicio)
        .lte('data', fim)
      if (alunoId) consulta = consulta.eq('aluno_id', alunoId)
      const { data, error } = await consulta
        .order('data', { ascending: false })
        .order('criado_em', { ascending: false })
        .order('id', { ascending: false })
      if (error) throw error
      return data
    },
  })
}
