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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      essays: {
        Row: {
          created_at: string | null
          essay_date: string | null
          essay_text: string | null
          grade: number | null
          id: string
          observations: string | null
          status: string | null
          theme: string
          time_spent_minutes: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          essay_date?: string | null
          essay_text?: string | null
          grade?: number | null
          id?: string
          observations?: string | null
          status?: string | null
          theme: string
          time_spent_minutes?: number | null
          user_id?: string
        }
        Update: {
          created_at?: string | null
          essay_date?: string | null
          essay_text?: string | null
          grade?: number | null
          id?: string
          observations?: string | null
          status?: string | null
          theme?: string
          time_spent_minutes?: number | null
          user_id?: string
        }
        Relationships: []
      }
      question_answers: {
        Row: {
          correct_option: string
          explanation: string
          question_id: string
        }
        ComputedFields: never
        Insert: {
          correct_option: string
          explanation: string
          question_id: string
        }
        Update: {
          correct_option?: string
          explanation?: string
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      question_attempts: {
        Row: {
          answered_at: string
          id: string
          is_correct: boolean
          question_id: string
          selected_option: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          id?: string
          is_correct: boolean
          question_id: string
          selected_option: string
          user_id: string
        }
        Update: {
          answered_at?: string
          id?: string
          is_correct?: boolean
          question_id?: string
          selected_option?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_attempts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "question_bank"
            referencedColumns: ["id"]
          },
        ]
      }
      question_bank: {
        Row: {
          board: string | null
          created_at: string
          difficulty: string
          exam_year: number | null
          id: string
          is_active: boolean
          option_a: string
          option_b: string
          option_c: string
          option_d: string
          option_e: string
          source_reference: string | null
          source_type: string
          statement: string
          subject: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          board?: string | null
          created_at?: string
          difficulty: string
          exam_year?: number | null
          id?: string
          is_active?: boolean
          option_a: string
          option_b: string
          option_c: string
          option_d: string
          option_e: string
          source_reference?: string | null
          source_type: string
          statement: string
          subject: string
          topic: string
        }
        Update: {
          board?: string | null
          created_at?: string
          difficulty?: string
          exam_year?: number | null
          id?: string
          is_active?: boolean
          option_a?: string
          option_b?: string
          option_c?: string
          option_d?: string
          option_e?: string
          source_reference?: string | null
          source_type?: string
          statement?: string
          subject?: string
          topic?: string
        }
        Relationships: []
      }
      study_goals: {
        Row: {
          daily_hours: number | null
          daily_questions_target: number | null
          id: string
          preferred_end_time: string | null
          preferred_start_time: string | null
          study_days: number | null
          updated_at: string | null
          user_id: string
          weekly_essays_target: number | null
          weekly_hours: number | null
          weekly_questions_target: number | null
        }
        ComputedFields: never
        Insert: {
          daily_hours?: number | null
          daily_questions_target?: number | null
          id?: string
          preferred_end_time?: string | null
          preferred_start_time?: string | null
          study_days?: number | null
          updated_at?: string | null
          user_id?: string
          weekly_essays_target?: number | null
          weekly_hours?: number | null
          weekly_questions_target?: number | null
        }
        Update: {
          daily_hours?: number | null
          daily_questions_target?: number | null
          id?: string
          preferred_end_time?: string | null
          preferred_start_time?: string | null
          study_days?: number | null
          updated_at?: string | null
          user_id?: string
          weekly_essays_target?: number | null
          weekly_hours?: number | null
          weekly_questions_target?: number | null
        }
        Relationships: []
      }
      study_records: {
        Row: {
          created_at: string | null
          duration_minutes: number | null
          end_time: string | null
          id: string
          notes: string | null
          questions_correct: number
          questions_done: number
          start_time: string | null
          study_date: string
          subject: string
          topic: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          id?: string
          notes?: string | null
          questions_correct?: number
          questions_done?: number
          start_time?: string | null
          study_date?: string
          subject: string
          topic?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          id?: string
          notes?: string | null
          questions_correct?: number
          questions_done?: number
          start_time?: string | null
          study_date?: string
          subject?: string
          topic?: string | null
          user_id?: string
        }
        Relationships: []
      }
      study_schedule: {
        Row: {
          created_at: string | null
          done: boolean
          duration_minutes: number | null
          id: string
          start_time: string | null
          subject: string
          user_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          done?: boolean
          duration_minutes?: number | null
          id?: string
          start_time?: string | null
          subject: string
          user_id?: string
          weekday: number
        }
        Update: {
          created_at?: string | null
          done?: boolean
          duration_minutes?: number | null
          id?: string
          start_time?: string | null
          subject?: string
          user_id?: string
          weekday?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      submit_question_answer: {
        Args: { p_question_id: string; p_selected_option: string }
        Returns: {
          correct_option: string
          explanation: string
          is_correct: boolean
        }[]
      }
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
