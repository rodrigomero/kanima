export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      aluno: {
        Row: {
          ativo: boolean
          cobrar_falta: boolean
          contato: string | null
          data_nascimento: string | null
          data_vinculo: string | null
          endereco: string | null
          escola: string | null
          id: string
          limite_alerta: number
          nome: string
          objetivo: string | null
          observacoes: string | null
          professor_id: string
          responsavel_id: string | null
          restricoes: string | null
          serie: string | null
          temas_interesses: string | null
          valor_aula: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cobrar_falta?: boolean
          contato?: string | null
          data_nascimento?: string | null
          data_vinculo?: string | null
          endereco?: string | null
          escola?: string | null
          id?: string
          limite_alerta?: number
          nome: string
          objetivo?: string | null
          observacoes?: string | null
          professor_id?: string
          responsavel_id?: string | null
          restricoes?: string | null
          serie?: string | null
          temas_interesses?: string | null
          valor_aula: number
        }
        Update: {
          ativo?: boolean
          cobrar_falta?: boolean
          contato?: string | null
          data_nascimento?: string | null
          data_vinculo?: string | null
          endereco?: string | null
          escola?: string | null
          id?: string
          limite_alerta?: number
          nome?: string
          objetivo?: string | null
          observacoes?: string | null
          professor_id?: string
          responsavel_id?: string | null
          restricoes?: string | null
          serie?: string | null
          temas_interesses?: string | null
          valor_aula?: number
        }
        Relationships: [
          {
            foreignKeyName: 'aluno_professor_id_fkey'
            columns: ['professor_id']
            isOneToOne: false
            referencedRelation: 'professor'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'aluno_responsavel_id_professor_id_fkey'
            columns: ['responsavel_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'responsavel'
            referencedColumns: ['id', 'professor_id']
          },
        ]
      }
      aula: {
        Row: {
          aluno_id: string
          atualizado_em: string | null
          cobrar_falta: boolean | null
          conteudo: string | null
          creditos: number
          criado_em: string
          data_hora: string
          disciplina: string | null
          duracao_min: number | null
          horario_id: string | null
          id: string
          motivo: string | null
          ocorrencia_em: string | null
          professor_id: string
          remarcada_para_id: string | null
          status: Database['public']['Enums']['status_aula']
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          atualizado_em?: string | null
          cobrar_falta?: boolean | null
          conteudo?: string | null
          creditos?: number
          criado_em?: string
          data_hora: string
          disciplina?: string | null
          duracao_min?: number | null
          horario_id?: string | null
          id?: string
          motivo?: string | null
          ocorrencia_em?: string | null
          professor_id?: string
          remarcada_para_id?: string | null
          status?: Database['public']['Enums']['status_aula']
        }
        Update: {
          aluno_id?: string
          atualizado_em?: string | null
          cobrar_falta?: boolean | null
          conteudo?: string | null
          creditos?: number
          criado_em?: string
          data_hora?: string
          disciplina?: string | null
          duracao_min?: number | null
          horario_id?: string | null
          id?: string
          motivo?: string | null
          ocorrencia_em?: string | null
          professor_id?: string
          remarcada_para_id?: string | null
          status?: Database['public']['Enums']['status_aula']
        }
        Relationships: [
          {
            foreignKeyName: 'aula_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'aluno'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'aula_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'saldo_aluno'
            referencedColumns: ['aluno_id', 'professor_id']
          },
          {
            foreignKeyName: 'aula_horario_id_professor_id_fkey'
            columns: ['horario_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'horario'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'aula_professor_id_fkey'
            columns: ['professor_id']
            isOneToOne: false
            referencedRelation: 'professor'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'aula_remarcada_para_id_professor_id_fkey'
            columns: ['remarcada_para_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'aula'
            referencedColumns: ['id', 'professor_id']
          },
        ]
      }
      horario: {
        Row: {
          aluno_id: string
          creditos: number
          criado_em: string
          dia_semana: number
          duracao_min: number
          hora_inicio: string
          id: string
          professor_id: string
          vigente_ate: string | null
          vigente_de: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          creditos?: number
          criado_em?: string
          dia_semana: number
          duracao_min: number
          hora_inicio: string
          id?: string
          professor_id?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Update: {
          aluno_id?: string
          creditos?: number
          criado_em?: string
          dia_semana?: number
          duracao_min?: number
          hora_inicio?: string
          id?: string
          professor_id?: string
          vigente_ate?: string | null
          vigente_de?: string
        }
        Relationships: [
          {
            foreignKeyName: 'horario_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'aluno'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'horario_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'saldo_aluno'
            referencedColumns: ['aluno_id', 'professor_id']
          },
          {
            foreignKeyName: 'horario_professor_id_fkey'
            columns: ['professor_id']
            isOneToOne: false
            referencedRelation: 'professor'
            referencedColumns: ['id']
          },
        ]
      }
      lancamento: {
        Row: {
          aluno_id: string
          aula_id: string | null
          comprovante_url: string | null
          creditos: number
          criado_em: string
          data: string
          descricao: string | null
          estorno_de_id: string | null
          id: string
          professor_id: string
          tipo: Database['public']['Enums']['tipo_lancamento']
          valor_nominal: number | null
          valor_pago: number | null
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          aula_id?: string | null
          comprovante_url?: string | null
          creditos: number
          criado_em?: string
          data: string
          descricao?: string | null
          estorno_de_id?: string | null
          id?: string
          professor_id?: string
          tipo: Database['public']['Enums']['tipo_lancamento']
          valor_nominal?: number | null
          valor_pago?: number | null
        }
        Update: {
          aluno_id?: string
          aula_id?: string | null
          comprovante_url?: string | null
          creditos?: number
          criado_em?: string
          data?: string
          descricao?: string | null
          estorno_de_id?: string | null
          id?: string
          professor_id?: string
          tipo?: Database['public']['Enums']['tipo_lancamento']
          valor_nominal?: number | null
          valor_pago?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'lancamento_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'aluno'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'saldo_aluno'
            referencedColumns: ['aluno_id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_aula_id_professor_id_fkey'
            columns: ['aula_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'aula'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_estorno_de_id_professor_id_fkey'
            columns: ['estorno_de_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'extrato_aluno'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_estorno_de_id_professor_id_fkey'
            columns: ['estorno_de_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'lancamento'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_professor_id_fkey'
            columns: ['professor_id']
            isOneToOne: false
            referencedRelation: 'professor'
            referencedColumns: ['id']
          },
        ]
      }
      professor: {
        Row: {
          celular: string | null
          criado_em: string
          email: string
          endereco: string | null
          id: string
          nome: string
          usuario: string
        }
        ComputedFields: never
        Insert: {
          celular?: string | null
          criado_em?: string
          email: string
          endereco?: string | null
          id: string
          nome: string
          usuario: string
        }
        Update: {
          celular?: string | null
          criado_em?: string
          email?: string
          endereco?: string | null
          id?: string
          nome?: string
          usuario?: string
        }
        Relationships: []
      }
      responsavel: {
        Row: {
          celular: string | null
          criado_em: string
          dia_vencimento: number | null
          email: string | null
          forma_pagamento: string | null
          id: string
          nome: string
          observacoes: string | null
          professor_id: string
        }
        ComputedFields: never
        Insert: {
          celular?: string | null
          criado_em?: string
          dia_vencimento?: number | null
          email?: string | null
          forma_pagamento?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          professor_id?: string
        }
        Update: {
          celular?: string | null
          criado_em?: string
          dia_vencimento?: number | null
          email?: string | null
          forma_pagamento?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          professor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'responsavel_professor_id_fkey'
            columns: ['professor_id']
            isOneToOne: false
            referencedRelation: 'professor'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      extrato_aluno: {
        Row: {
          aluno_id: string
          aula_id: string | null
          comprovante_url: string | null
          creditos: number
          criado_em: string
          data: string
          descricao: string | null
          estornado: boolean | null
          estorno_de_id: string | null
          id: string
          professor_id: string
          saldo_apos: number | null
          tipo: Database['public']['Enums']['tipo_lancamento']
          valor_esperado: number | null
          valor_nominal: number | null
          valor_pago: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: 'lancamento_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'aluno'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_aluno_id_professor_id_fkey'
            columns: ['aluno_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'saldo_aluno'
            referencedColumns: ['aluno_id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_aula_id_professor_id_fkey'
            columns: ['aula_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'aula'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_estorno_de_id_professor_id_fkey'
            columns: ['estorno_de_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'extrato_aluno'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_estorno_de_id_professor_id_fkey'
            columns: ['estorno_de_id', 'professor_id']
            isOneToOne: false
            referencedRelation: 'lancamento'
            referencedColumns: ['id', 'professor_id']
          },
          {
            foreignKeyName: 'lancamento_professor_id_fkey'
            columns: ['professor_id']
            isOneToOne: false
            referencedRelation: 'professor'
            referencedColumns: ['id']
          },
        ]
      }
      saldo_aluno: {
        Row: {
          aluno_id: string
          professor_id: string
          saldo: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: 'aluno_professor_id_fkey'
            columns: ['professor_id']
            isOneToOne: false
            referencedRelation: 'professor'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Functions: {
      alterar_horario: {
        Args: {
          p_creditos: number
          p_dia_semana: number
          p_duracao_min: number
          p_hora_inicio: string
          p_horario_id: string
        }
        Returns: number
      }
      criar_aula: {
        Args: {
          p_aluno_id: string
          p_cobrar_falta?: boolean
          p_conteudo?: string
          p_creditos: number
          p_data_hora: string
          p_duracao_min: number
          p_motivo?: string
          p_status?: Database['public']['Enums']['status_aula']
        }
        Returns: {
          aluno_id: string
          atualizado_em: string | null
          cobrar_falta: boolean | null
          conteudo: string | null
          creditos: number
          criado_em: string
          data_hora: string
          disciplina: string | null
          duracao_min: number | null
          horario_id: string | null
          id: string
          motivo: string | null
          ocorrencia_em: string | null
          professor_id: string
          remarcada_para_id: string | null
          status: Database['public']['Enums']['status_aula']
        }
        SetofOptions: {
          from: '*'
          to: 'aula'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      criar_horarios: {
        Args: {
          p_aluno_id: string
          p_creditos: number
          p_dias: number[]
          p_duracao_min: number
          p_hora_inicio: string
          p_vigente_ate?: string
          p_vigente_de: string
        }
        Returns: {
          aluno_id: string
          creditos: number
          criado_em: string
          dia_semana: number
          duracao_min: number
          hora_inicio: string
          id: string
          professor_id: string
          vigente_ate: string | null
          vigente_de: string
        }[]
        SetofOptions: {
          from: '*'
          to: 'horario'
          isOneToOne: false
          isSetofReturn: true
        }
      }
      encerrar_horario: {
        Args: { p_horario_id: string; p_ultima_data: string }
        Returns: number
      }
      estornar_lancamento: {
        Args: { p_descricao?: string; p_lancamento_id: string }
        Returns: {
          aluno_id: string
          aula_id: string | null
          comprovante_url: string | null
          creditos: number
          criado_em: string
          data: string
          descricao: string | null
          estorno_de_id: string | null
          id: string
          professor_id: string
          tipo: Database['public']['Enums']['tipo_lancamento']
          valor_nominal: number | null
          valor_pago: number | null
        }
        SetofOptions: {
          from: '*'
          to: 'lancamento'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      gerar_aulas_agendadas: { Args: { p_ate: string }; Returns: number }
      receita_mensal: {
        Args: { p_fim: string; p_inicio: string }
        Returns: {
          diferenca: number
          mes: string
          valor_esperado: number
          valor_recebido: number
        }[]
      }
      registrar_ajuste: {
        Args: {
          p_aluno_id: string
          p_creditos: number
          p_data: string
          p_descricao: string
        }
        Returns: {
          aluno_id: string
          aula_id: string | null
          comprovante_url: string | null
          creditos: number
          criado_em: string
          data: string
          descricao: string | null
          estorno_de_id: string | null
          id: string
          professor_id: string
          tipo: Database['public']['Enums']['tipo_lancamento']
          valor_nominal: number | null
          valor_pago: number | null
        }
        SetofOptions: {
          from: '*'
          to: 'lancamento'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      registrar_aula: {
        Args: {
          p_aula_id: string
          p_cobrar_falta?: boolean
          p_conteudo?: string
          p_creditos?: number
          p_motivo?: string
          p_status: Database['public']['Enums']['status_aula']
        }
        Returns: {
          aluno_id: string
          atualizado_em: string | null
          cobrar_falta: boolean | null
          conteudo: string | null
          creditos: number
          criado_em: string
          data_hora: string
          disciplina: string | null
          duracao_min: number | null
          horario_id: string | null
          id: string
          motivo: string | null
          ocorrencia_em: string | null
          professor_id: string
          remarcada_para_id: string | null
          status: Database['public']['Enums']['status_aula']
        }
        SetofOptions: {
          from: '*'
          to: 'aula'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      registrar_pagamento: {
        Args: {
          p_aluno_id: string
          p_comprovante_path?: string
          p_creditos: number
          p_data: string
          p_descricao?: string
          p_valor_pago: number
        }
        Returns: {
          aluno_id: string
          aula_id: string | null
          comprovante_url: string | null
          creditos: number
          criado_em: string
          data: string
          descricao: string | null
          estorno_de_id: string | null
          id: string
          professor_id: string
          tipo: Database['public']['Enums']['tipo_lancamento']
          valor_nominal: number | null
          valor_pago: number | null
        }
        SetofOptions: {
          from: '*'
          to: 'lancamento'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      relatorio_diferenca: {
        Args: { p_fim: string; p_inicio: string }
        Returns: {
          aluno_id: string
          aluno_nome: string
          creditos: number
          diferenca: number
          pagamentos: number
          valor_esperado: number
          valor_recebido: number
        }[]
      }
      remarcar_aula: {
        Args: { p_aula_id: string; p_motivo?: string; p_nova_data_hora: string }
        Returns: {
          aluno_id: string
          atualizado_em: string | null
          cobrar_falta: boolean | null
          conteudo: string | null
          creditos: number
          criado_em: string
          data_hora: string
          disciplina: string | null
          duracao_min: number | null
          horario_id: string | null
          id: string
          motivo: string | null
          ocorrencia_em: string | null
          professor_id: string
          remarcada_para_id: string | null
          status: Database['public']['Enums']['status_aula']
        }
        SetofOptions: {
          from: '*'
          to: 'aula'
          isOneToOne: true
          isSetofReturn: false
        }
      }
      usuario_disponivel: { Args: { p_usuario: string }; Returns: boolean }
    }
    Enums: {
      status_aula:
        'agendada' | 'realizada' | 'cancelada' | 'falta_aluno' | 'remarcada'
      tipo_lancamento: 'pagamento' | 'aula' | 'ajuste' | 'estorno'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      status_aula: [
        'agendada',
        'realizada',
        'cancelada',
        'falta_aluno',
        'remarcada',
      ],
      tipo_lancamento: ['pagamento', 'aula', 'ajuste', 'estorno'],
    },
  },
} as const
