export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      billing_plans: {
        Row: {
          amount: number;
          amount_mode: string;
          created_at: string;
          customer_id: string;
          end_date: string | null;
          id: string;
          is_active: boolean;
          notes: string | null;
          occurrences_per_month: number | null;
          owner_id: string;
          start_date: string;
          type: string;
          updated_at: string;
        };
        Insert: {
          amount: number;
          amount_mode: string;
          created_at?: string;
          customer_id: string;
          end_date?: string | null;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          occurrences_per_month?: number | null;
          owner_id?: string;
          start_date: string;
          type: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          amount_mode?: string;
          created_at?: string;
          customer_id?: string;
          end_date?: string | null;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          occurrences_per_month?: number | null;
          owner_id?: string;
          start_date?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "billing_plans_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
        ];
      };
      customers: {
        Row: {
          created_at: string;
          email: string | null;
          id: string;
          is_active: boolean;
          name: string;
          notes: string | null;
          owner_id: string;
          phone: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          notes?: string | null;
          owner_id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          notes?: string | null;
          owner_id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      patient_ai_messages: {
        Row: {
          content: string;
          created_at: string;
          customer_id: string;
          id: string;
          kind: string;
          owner_id: string;
          report_id: string | null;
          role: string;
        };
        Insert: {
          content: string;
          created_at?: string;
          customer_id: string;
          id?: string;
          kind?: string;
          owner_id?: string;
          report_id?: string | null;
          role: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          customer_id?: string;
          id?: string;
          kind?: string;
          owner_id?: string;
          report_id?: string | null;
          role?: string;
        };
        Relationships: [
          {
            foreignKeyName: "patient_ai_messages_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "patient_ai_messages_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "session_reports";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          amount: number;
          billing_plan_id: string | null;
          created_at: string;
          customer_id: string;
          due_date: string;
          id: string;
          notes: string | null;
          owner_id: string;
          paid_at: string | null;
          payment_method: string | null;
          reference_month: string | null;
          sequence: number | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          amount: number;
          billing_plan_id?: string | null;
          created_at?: string;
          customer_id: string;
          due_date: string;
          id?: string;
          notes?: string | null;
          owner_id?: string;
          paid_at?: string | null;
          payment_method?: string | null;
          reference_month?: string | null;
          sequence?: number | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          billing_plan_id?: string | null;
          created_at?: string;
          customer_id?: string;
          due_date?: string;
          id?: string;
          notes?: string | null;
          owner_id?: string;
          paid_at?: string | null;
          payment_method?: string | null;
          reference_month?: string | null;
          sequence?: number | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_billing_plan_id_fkey";
            columns: ["billing_plan_id"];
            isOneToOne: false;
            referencedRelation: "billing_plans";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "payments_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      session_reports: {
        Row: {
          audio_path: string | null;
          created_at: string;
          customer_id: string;
          emotional_state: string;
          id: string;
          interventions: string[];
          main_topics: string[];
          next_steps: string[];
          owner_id: string;
          risk_flags: string[];
          session_date: string;
          status: string;
          summary: string;
          transcript: string | null;
          updated_at: string;
        };
        Insert: {
          audio_path?: string | null;
          created_at?: string;
          customer_id: string;
          emotional_state?: string;
          id?: string;
          interventions?: string[];
          main_topics?: string[];
          next_steps?: string[];
          owner_id?: string;
          risk_flags?: string[];
          session_date?: string;
          status?: string;
          summary?: string;
          transcript?: string | null;
          updated_at?: string;
        };
        Update: {
          audio_path?: string | null;
          created_at?: string;
          customer_id?: string;
          emotional_state?: string;
          id?: string;
          interventions?: string[];
          main_topics?: string[];
          next_steps?: string[];
          owner_id?: string;
          risk_flags?: string[];
          session_date?: string;
          status?: string;
          summary?: string;
          transcript?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "session_reports_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      generate_month_payments: {
        Args: { p_month: string };
        Returns: number;
      };
      generate_plan_payments: {
        Args: { p_plan_id: string; p_month: string };
        Returns: number;
      };
      get_payment_summary: {
        Args: { p_today: string; p_from: string; p_to: string };
        Returns: {
          received_total: number;
          received_count: number;
          pending_total: number;
          pending_count: number;
          overdue_total: number;
          overdue_count: number;
        }[];
      };
      save_customer_with_billing_plan: {
        Args: {
          p_customer_id: string | null;
          p_name: string;
          p_email: string | null;
          p_phone: string | null;
          p_notes: string | null;
          p_plan_type: string;
          p_amount: number;
          p_amount_mode: string;
          p_occurrences_per_month: number | null;
          p_start_date: string | null;
        };
        Returns: {
          created_at: string;
          email: string | null;
          id: string;
          is_active: boolean;
          name: string;
          notes: string | null;
          owner_id: string;
          phone: string | null;
          updated_at: string;
        };
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
