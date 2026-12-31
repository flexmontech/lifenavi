export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      ai_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_proposals: {
        Row: {
          created_at: string
          id: string
          item_date: string | null
          item_id: string | null
          kind: string
          module: string
          notes: string
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_date?: string | null
          item_id?: string | null
          kind: string
          module: string
          notes?: string
          status?: string
          title: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_date?: string | null
          item_id?: string | null
          kind?: string
          module?: string
          notes?: string
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          day: string
          input_tokens: number
          messages: number
          output_tokens: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          input_tokens?: number
          messages?: number
          output_tokens?: number
          user_id: string
        }
        Update: {
          day?: string
          input_tokens?: number
          messages?: number
          output_tokens?: number
          user_id?: string
        }
        Relationships: []
      }
      items: {
        Row: {
          amount: number | null
          completed_at: string | null
          created_at: string
          done: boolean
          id: string
          item_date: string | null
          kind: string
          last_done_on: string | null
          module: string
          notes: string
          source: string
          streak: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          completed_at?: string | null
          created_at?: string
          done?: boolean
          id?: string
          item_date?: string | null
          kind: string
          last_done_on?: string | null
          module: string
          notes?: string
          source?: string
          streak?: number
          title: string
          user_id?: string
        }
        Update: {
          amount?: number | null
          completed_at?: string | null
          created_at?: string
          done?: boolean
          id?: string
          item_date?: string | null
          kind?: string
          last_done_on?: string | null
          module?: string
          notes?: string
          source?: string
          streak?: number
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      plan_settings: {
        Row: {
          ai_messages_per_day: number
          currency: string | null
          max_proposals: number
          plan: string
          price_cents: number | null
        }
        ComputedFields: never
        Insert: {
          ai_messages_per_day: number
          currency?: string | null
          max_proposals: number
          plan: string
          price_cents?: number | null
        }
        Update: {
          ai_messages_per_day?: number
          currency?: string | null
          max_proposals?: number
          plan?: string
          price_cents?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          ai_enabled: boolean
          assistant_memory: string
          created_at: string
          display_name: string
          id: string
          interests: string[]
          monthly_budget: number | null
          onboarded: boolean
          time_zone: string
        }
        ComputedFields: never
        Insert: {
          ai_enabled?: boolean
          assistant_memory?: string
          created_at?: string
          display_name?: string
          id: string
          interests?: string[]
          monthly_budget?: number | null
          onboarded?: boolean
          time_zone?: string
        }
        Update: {
          ai_enabled?: boolean
          assistant_memory?: string
          created_at?: string
          display_name?: string
          id?: string
          interests?: string[]
          monthly_budget?: number | null
          onboarded?: boolean
          time_zone?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_proposal: { Args: { p_id: string }; Returns: string }
      consume_ai_allowance: { Args: Record<PropertyKey, never>; Returns: Json }
      my_plan: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
