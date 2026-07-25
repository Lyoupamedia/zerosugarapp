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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          code: string
          id: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          code: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          code?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      challenges: {
        Row: {
          code: string
          created_at: string
          description_ar: string
          duration_days: number
          id: string
          title_ar: string
          type: Database["public"]["Enums"]["relapse_type"]
        }
        Insert: {
          code: string
          created_at?: string
          description_ar: string
          duration_days: number
          id?: string
          title_ar: string
          type: Database["public"]["Enums"]["relapse_type"]
        }
        Update: {
          code?: string
          created_at?: string
          description_ar?: string
          duration_days?: number
          id?: string
          title_ar?: string
          type?: Database["public"]["Enums"]["relapse_type"]
        }
        Relationships: []
      }
      daily_checkins: {
        Row: {
          bread_clean: boolean | null
          created_at: string
          date: string
          id: string
          sugar_clean: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bread_clean?: boolean | null
          created_at?: string
          date?: string
          id?: string
          sugar_clean?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bread_clean?: boolean | null
          created_at?: string
          date?: string
          id?: string
          sugar_clean?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meals: {
        Row: {
          created_at: string
          date: string
          has_bread: boolean
          has_sugar: boolean
          id: string
          meal_type: Database["public"]["Enums"]["meal_type"]
          notes: string | null
          photo_path: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          has_bread?: boolean
          has_sugar?: boolean
          id?: string
          meal_type: Database["public"]["Enums"]["meal_type"]
          notes?: string | null
          photo_path?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          has_bread?: boolean
          has_sugar?: boolean
          id?: string
          meal_type?: Database["public"]["Enums"]["meal_type"]
          notes?: string | null
          photo_path?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          difficulty: Database["public"]["Enums"]["difficulty_level"] | null
          goal: Database["public"]["Enums"]["goal_type"] | null
          id: string
          name: string | null
          notifications_enabled: boolean
          onboarded: boolean
          start_date: string
          target_weight: number | null
          updated_at: string
          weight: number | null
        }
        Insert: {
          created_at?: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"] | null
          goal?: Database["public"]["Enums"]["goal_type"] | null
          id: string
          name?: string | null
          notifications_enabled?: boolean
          onboarded?: boolean
          start_date?: string
          target_weight?: number | null
          updated_at?: string
          weight?: number | null
        }
        Update: {
          created_at?: string
          difficulty?: Database["public"]["Enums"]["difficulty_level"] | null
          goal?: Database["public"]["Enums"]["goal_type"] | null
          id?: string
          name?: string | null
          notifications_enabled?: boolean
          onboarded?: boolean
          start_date?: string
          target_weight?: number | null
          updated_at?: string
          weight?: number | null
        }
        Relationships: []
      }
      quotes: {
        Row: {
          author: string | null
          id: string
          text_ar: string
        }
        Insert: {
          author?: string | null
          id?: string
          text_ar: string
        }
        Update: {
          author?: string | null
          id?: string
          text_ar?: string
        }
        Relationships: []
      }
      relapses: {
        Row: {
          created_at: string
          date: string
          id: string
          note: string | null
          reason: Database["public"]["Enums"]["relapse_reason"]
          type: Database["public"]["Enums"]["relapse_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          note?: string | null
          reason: Database["public"]["Enums"]["relapse_reason"]
          type: Database["public"]["Enums"]["relapse_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          note?: string | null
          reason?: Database["public"]["Enums"]["relapse_reason"]
          type?: Database["public"]["Enums"]["relapse_type"]
          user_id?: string
        }
        Relationships: []
      }
      user_challenges: {
        Row: {
          challenge_id: string
          completed_at: string | null
          created_at: string
          id: string
          started_at: string
          status: string
          user_id: string
        }
        Insert: {
          challenge_id: string
          completed_at?: string | null
          created_at?: string
          id?: string
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_challenges_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      difficulty_level: "easy" | "medium" | "hard"
      goal_type: "sugar" | "bread" | "both"
      meal_type: "breakfast" | "lunch" | "dinner" | "snack"
      relapse_reason:
        | "stress"
        | "party"
        | "restaurant"
        | "travel"
        | "craving"
        | "boredom"
        | "other"
      relapse_type: "sugar" | "bread" | "both"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      difficulty_level: ["easy", "medium", "hard"],
      goal_type: ["sugar", "bread", "both"],
      meal_type: ["breakfast", "lunch", "dinner", "snack"],
      relapse_reason: [
        "stress",
        "party",
        "restaurant",
        "travel",
        "craving",
        "boredom",
        "other",
      ],
      relapse_type: ["sugar", "bread", "both"],
    },
  },
} as const
