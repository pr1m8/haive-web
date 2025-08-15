export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  agents: {
    Tables: {
      agent_engines: {
        Row: {
          agent_id: string;
          created_at: string | null;
          engine_id: string;
          id: string;
          role: string | null;
          updated_at: string | null;
        };
        Insert: {
          agent_id: string;
          created_at?: string | null;
          engine_id: string;
          id?: string;
          role?: string | null;
          updated_at?: string | null;
        };
        Update: {
          agent_id?: string;
          created_at?: string | null;
          engine_id?: string;
          id?: string;
          role?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "agent_engines_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
        ];
      };
      agent_tools: {
        Row: {
          agent_id: string;
          created_at: string | null;
          id: string;
          tool_id: string;
        };
        Insert: {
          agent_id: string;
          created_at?: string | null;
          id?: string;
          tool_id: string;
        };
        Update: {
          agent_id?: string;
          created_at?: string | null;
          id?: string;
          tool_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "agent_tools_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
        ];
      };
      agents: {
        Row: {
          core_configuration: Json | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          design_philosophy: Json | null;
          display_name: string;
          id: string;
          input_schema_id: string | null;
          is_experimental: boolean | null;
          is_public: boolean | null;
          name: string;
          output_schema_id: string | null;
          source_code: string | null;
          state_schema_id: string | null;
          type_id: string;
          updated_at: string | null;
        };
        Insert: {
          core_configuration?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          design_philosophy?: Json | null;
          display_name: string;
          id?: string;
          input_schema_id?: string | null;
          is_experimental?: boolean | null;
          is_public?: boolean | null;
          name: string;
          output_schema_id?: string | null;
          source_code?: string | null;
          state_schema_id?: string | null;
          type_id: string;
          updated_at?: string | null;
        };
        Update: {
          core_configuration?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          design_philosophy?: Json | null;
          display_name?: string;
          id?: string;
          input_schema_id?: string | null;
          is_experimental?: boolean | null;
          is_public?: boolean | null;
          name?: string;
          output_schema_id?: string | null;
          source_code?: string | null;
          state_schema_id?: string | null;
          type_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "agents_type_id_fkey";
            columns: ["type_id"];
            isOneToOne: false;
            referencedRelation: "types";
            referencedColumns: ["id"];
          },
        ];
      };
      types: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      model_mode:
        | "chat"
        | "embedding"
        | "completion"
        | "image_generation"
        | "audio_transcription"
        | "audio_speech"
        | "moderation"
        | "rerank";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  audit: {
    Tables: {
      audit_logs: {
        Row: {
          action: string;
          created_at: string | null;
          entity_id: string | null;
          entity_name: string | null;
          entity_type: string;
          id: string;
          metadata: Json | null;
          performance_impact: Json | null;
          user_id: string | null;
        };
        Insert: {
          action: string;
          created_at?: string | null;
          entity_id?: string | null;
          entity_name?: string | null;
          entity_type: string;
          id?: string;
          metadata?: Json | null;
          performance_impact?: Json | null;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          created_at?: string | null;
          entity_id?: string | null;
          entity_name?: string | null;
          entity_type?: string;
          id?: string;
          metadata?: Json | null;
          performance_impact?: Json | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      import_logs: {
        Row: {
          created_at: string | null;
          entity_name: string;
          entity_type: string;
          id: string;
          import_session: string;
          message: string | null;
          status: string;
          traceback: string | null;
        };
        Insert: {
          created_at?: string | null;
          entity_name: string;
          entity_type: string;
          id?: string;
          import_session: string;
          message?: string | null;
          status: string;
          traceback?: string | null;
        };
        Update: {
          created_at?: string | null;
          entity_name?: string;
          entity_type?: string;
          id?: string;
          import_session?: string;
          message?: string | null;
          status?: string;
          traceback?: string | null;
        };
        Relationships: [];
      };
      runtime_logs: {
        Row: {
          component_id: string | null;
          component_type: string;
          created_at: string | null;
          details: Json | null;
          id: string;
          log_level: string;
          log_type: string;
          message: string | null;
          user_id: string | null;
        };
        Insert: {
          component_id?: string | null;
          component_type: string;
          created_at?: string | null;
          details?: Json | null;
          id?: string;
          log_level: string;
          log_type: string;
          message?: string | null;
          user_id?: string | null;
        };
        Update: {
          component_id?: string | null;
          component_type?: string;
          created_at?: string | null;
          details?: Json | null;
          id?: string;
          log_level?: string;
          log_type?: string;
          message?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  components: {
    Tables: {
      checkpoints: {
        Row: {
          checkpoint_id: string;
          created_at: string;
          data: Json;
          id: string;
          is_final: boolean | null;
          namespace: string;
          thread_id: string;
        };
        Insert: {
          checkpoint_id: string;
          created_at?: string;
          data: Json;
          id?: string;
          is_final?: boolean | null;
          namespace: string;
          thread_id: string;
        };
        Update: {
          checkpoint_id?: string;
          created_at?: string;
          data?: Json;
          id?: string;
          is_final?: boolean | null;
          namespace?: string;
          thread_id?: string;
        };
        Relationships: [];
      };
      engines: {
        Row: {
          config_data: Json;
          created_at: string;
          description: string | null;
          engine_type: string;
          id: string;
          is_default: boolean | null;
          name: string;
          updated_at: string;
        };
        Insert: {
          config_data: Json;
          created_at?: string;
          description?: string | null;
          engine_type: string;
          id?: string;
          is_default?: boolean | null;
          name: string;
          updated_at?: string;
        };
        Update: {
          config_data?: Json;
          created_at?: string;
          description?: string | null;
          engine_type?: string;
          id?: string;
          is_default?: boolean | null;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      state_schemas: {
        Row: {
          created_at: string;
          id: string;
          is_default: boolean | null;
          name: string;
          schema_data: Json;
          schema_type: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_default?: boolean | null;
          name: string;
          schema_data: Json;
          schema_type: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_default?: boolean | null;
          name?: string;
          schema_data?: Json;
          schema_type?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      threads: {
        Row: {
          agent_id: string | null;
          created_at: string;
          id: string;
          metadata: Json | null;
          name: string | null;
          status: string | null;
          thread_id: string;
          updated_at: string;
        };
        Insert: {
          agent_id?: string | null;
          created_at?: string;
          id?: string;
          metadata?: Json | null;
          name?: string | null;
          status?: string | null;
          thread_id: string;
          updated_at?: string;
        };
        Update: {
          agent_id?: string | null;
          created_at?: string;
          id?: string;
          metadata?: Json | null;
          name?: string | null;
          status?: string | null;
          thread_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  config: {
    Tables: {
      component_env_mappings: {
        Row: {
          component_id: string;
          created_at: string | null;
          env_var_id: string;
          id: string;
          is_detected: boolean | null;
          priority: number | null;
          updated_at: string | null;
          vault_secret_id: string | null;
        };
        Insert: {
          component_id: string;
          created_at?: string | null;
          env_var_id: string;
          id?: string;
          is_detected?: boolean | null;
          priority?: number | null;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Update: {
          component_id?: string;
          created_at?: string | null;
          env_var_id?: string;
          id?: string;
          is_detected?: boolean | null;
          priority?: number | null;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "component_env_mappings_component_id_fkey";
            columns: ["component_id"];
            isOneToOne: false;
            referencedRelation: "components";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "component_env_mappings_env_var_id_fkey";
            columns: ["env_var_id"];
            isOneToOne: false;
            referencedRelation: "environment_variables";
            referencedColumns: ["id"];
          },
        ];
      };
      component_types: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      components: {
        Row: {
          component_type_id: string;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          display_name: string;
          extended_metadata: Json | null;
          external_id: string | null;
          id: string;
          is_available: boolean | null;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          component_type_id: string;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name: string;
          extended_metadata?: Json | null;
          external_id?: string | null;
          id?: string;
          is_available?: boolean | null;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          component_type_id?: string;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name?: string;
          extended_metadata?: Json | null;
          external_id?: string | null;
          id?: string;
          is_available?: boolean | null;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "components_component_type_id_fkey";
            columns: ["component_type_id"];
            isOneToOne: false;
            referencedRelation: "component_types";
            referencedColumns: ["id"];
          },
        ];
      };
      env_var_detection_patterns: {
        Row: {
          component_id: string;
          created_at: string | null;
          id: string;
          pattern: string;
          priority: number | null;
          updated_at: string | null;
        };
        Insert: {
          component_id: string;
          created_at?: string | null;
          id?: string;
          pattern: string;
          priority?: number | null;
          updated_at?: string | null;
        };
        Update: {
          component_id?: string;
          created_at?: string | null;
          id?: string;
          pattern?: string;
          priority?: number | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "env_var_detection_patterns_component_id_fkey";
            columns: ["component_id"];
            isOneToOne: false;
            referencedRelation: "components";
            referencedColumns: ["id"];
          },
        ];
      };
      environment_variables: {
        Row: {
          created_at: string | null;
          default_value: string | null;
          description: string | null;
          display_name: string;
          id: string;
          is_required: boolean | null;
          is_secret: boolean | null;
          name: string;
          updated_at: string | null;
          vault_secret_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          default_value?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          is_required?: boolean | null;
          is_secret?: boolean | null;
          name: string;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          default_value?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          is_required?: boolean | null;
          is_secret?: boolean | null;
          name?: string;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  engines: {
    Tables: {
      engine_tools: {
        Row: {
          binding_method: string | null;
          created_at: string | null;
          engine_id: string;
          id: string;
          tool_id: string;
          updated_at: string | null;
        };
        Insert: {
          binding_method?: string | null;
          created_at?: string | null;
          engine_id: string;
          id?: string;
          tool_id: string;
          updated_at?: string | null;
        };
        Update: {
          binding_method?: string | null;
          created_at?: string | null;
          engine_id?: string;
          id?: string;
          tool_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "engine_tools_engine_id_fkey";
            columns: ["engine_id"];
            isOneToOne: false;
            referencedRelation: "engines";
            referencedColumns: ["id"];
          },
        ];
      };
      engine_types: {
        Row: {
          base_class: string | null;
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          is_invokable: boolean | null;
          name: string;
          schema_definition: Json | null;
          updated_at: string | null;
        };
        Insert: {
          base_class?: string | null;
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          is_invokable?: boolean | null;
          name: string;
          schema_definition?: Json | null;
          updated_at?: string | null;
        };
        Update: {
          base_class?: string | null;
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          is_invokable?: boolean | null;
          name?: string;
          schema_definition?: Json | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      engine_versions: {
        Row: {
          changes_description: Json | null;
          config: Json | null;
          created_at: string | null;
          engine_id: string;
          id: string;
          version: string;
        };
        Insert: {
          changes_description?: Json | null;
          config?: Json | null;
          created_at?: string | null;
          engine_id: string;
          id?: string;
          version: string;
        };
        Update: {
          changes_description?: Json | null;
          config?: Json | null;
          created_at?: string | null;
          engine_id?: string;
          id?: string;
          version?: string;
        };
        Relationships: [
          {
            foreignKeyName: "engine_versions_engine_id_fkey";
            columns: ["engine_id"];
            isOneToOne: false;
            referencedRelation: "engines";
            referencedColumns: ["id"];
          },
        ];
      };
      engines: {
        Row: {
          allows_runtime_config: boolean | null;
          config: Json | null;
          config_vault_refs: Json | null;
          created_at: string | null;
          created_by: string | null;
          default_runtime_config: Json | null;
          description: string | null;
          display_name: string;
          id: string;
          is_public: boolean | null;
          name: string;
          provider_id: string | null;
          state_schema_id: string | null;
          type_id: string;
          updated_at: string | null;
          vault_secret_id: string | null;
        };
        Insert: {
          allows_runtime_config?: boolean | null;
          config?: Json | null;
          config_vault_refs?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          default_runtime_config?: Json | null;
          description?: string | null;
          display_name: string;
          id?: string;
          is_public?: boolean | null;
          name: string;
          provider_id?: string | null;
          state_schema_id?: string | null;
          type_id: string;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Update: {
          allows_runtime_config?: boolean | null;
          config?: Json | null;
          config_vault_refs?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          default_runtime_config?: Json | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          is_public?: boolean | null;
          name?: string;
          provider_id?: string | null;
          state_schema_id?: string | null;
          type_id?: string;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "engines_type_id_fkey";
            columns: ["type_id"];
            isOneToOne: false;
            referencedRelation: "engine_types";
            referencedColumns: ["id"];
          },
        ];
      };
      node_instances: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          custom_code: string | null;
          default_runtime_config_id: string | null;
          display_name: string;
          engine_id: string | null;
          id: string;
          input_mapping: Json | null;
          is_public: boolean | null;
          name: string;
          output_mapping: Json | null;
          type_id: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          custom_code?: string | null;
          default_runtime_config_id?: string | null;
          display_name: string;
          engine_id?: string | null;
          id?: string;
          input_mapping?: Json | null;
          is_public?: boolean | null;
          name: string;
          output_mapping?: Json | null;
          type_id: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          custom_code?: string | null;
          default_runtime_config_id?: string | null;
          display_name?: string;
          engine_id?: string | null;
          id?: string;
          input_mapping?: Json | null;
          is_public?: boolean | null;
          name?: string;
          output_mapping?: Json | null;
          type_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "node_instances_default_runtime_config_id_fkey";
            columns: ["default_runtime_config_id"];
            isOneToOne: false;
            referencedRelation: "runtime_configurations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "node_instances_engine_id_fkey";
            columns: ["engine_id"];
            isOneToOne: false;
            referencedRelation: "engines";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "node_instances_type_id_fkey";
            columns: ["type_id"];
            isOneToOne: false;
            referencedRelation: "node_types";
            referencedColumns: ["id"];
          },
        ];
      };
      node_middlewares: {
        Row: {
          created_at: string | null;
          execution_order: number | null;
          id: string;
          middleware_code: string | null;
          middleware_type: string;
          node_id: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          execution_order?: number | null;
          id?: string;
          middleware_code?: string | null;
          middleware_type: string;
          node_id: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          execution_order?: number | null;
          id?: string;
          middleware_code?: string | null;
          middleware_type?: string;
          node_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "node_middlewares_node_id_fkey";
            columns: ["node_id"];
            isOneToOne: false;
            referencedRelation: "node_instances";
            referencedColumns: ["id"];
          },
        ];
      };
      node_types: {
        Row: {
          allowed_engine_types: Json | null;
          created_at: string | null;
          description: string | null;
          display_name: string;
          has_custom_code: boolean | null;
          id: string;
          input_schema: Json | null;
          name: string;
          output_schema: Json | null;
          updated_at: string | null;
        };
        Insert: {
          allowed_engine_types?: Json | null;
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          has_custom_code?: boolean | null;
          id?: string;
          input_schema?: Json | null;
          name: string;
          output_schema?: Json | null;
          updated_at?: string | null;
        };
        Update: {
          allowed_engine_types?: Json | null;
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          has_custom_code?: boolean | null;
          id?: string;
          input_schema?: Json | null;
          name?: string;
          output_schema?: Json | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      runtime_configurations: {
        Row: {
          config_values: Json | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          engine_id: string;
          id: string;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          config_values?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          engine_id: string;
          id?: string;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          config_values?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          engine_id?: string;
          id?: string;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "runtime_configurations_engine_id_fkey";
            columns: ["engine_id"];
            isOneToOne: false;
            referencedRelation: "engines";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  games: {
    Tables: {
      agent_competitions: {
        Row: {
          competition_domain: string | null;
          competition_end: string | null;
          competition_rules: Json | null;
          competition_start: string | null;
          competition_status: string | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          evaluation_framework: Json | null;
          id: string;
          max_participants: number | null;
          name: string;
          prize_structure: Json | null;
          registration_end: string | null;
          registration_start: string | null;
          total_prize_pool: number | null;
          updated_at: string | null;
        };
        Insert: {
          competition_domain?: string | null;
          competition_end?: string | null;
          competition_rules?: Json | null;
          competition_start?: string | null;
          competition_status?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          evaluation_framework?: Json | null;
          id?: string;
          max_participants?: number | null;
          name: string;
          prize_structure?: Json | null;
          registration_end?: string | null;
          registration_start?: string | null;
          total_prize_pool?: number | null;
          updated_at?: string | null;
        };
        Update: {
          competition_domain?: string | null;
          competition_end?: string | null;
          competition_rules?: Json | null;
          competition_start?: string | null;
          competition_status?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          evaluation_framework?: Json | null;
          id?: string;
          max_participants?: number | null;
          name?: string;
          prize_structure?: Json | null;
          registration_end?: string | null;
          registration_start?: string | null;
          total_prize_pool?: number | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      competition_stages: {
        Row: {
          challenge_parameters: Json | null;
          competition_id: string;
          created_at: string | null;
          end_time: string | null;
          id: string;
          stage_configuration: Json | null;
          stage_name: string;
          stage_status: string | null;
          stage_type: string | null;
          start_time: string | null;
          success_criteria: Json | null;
          updated_at: string | null;
        };
        Insert: {
          challenge_parameters?: Json | null;
          competition_id: string;
          created_at?: string | null;
          end_time?: string | null;
          id?: string;
          stage_configuration?: Json | null;
          stage_name: string;
          stage_status?: string | null;
          stage_type?: string | null;
          start_time?: string | null;
          success_criteria?: Json | null;
          updated_at?: string | null;
        };
        Update: {
          challenge_parameters?: Json | null;
          competition_id?: string;
          created_at?: string | null;
          end_time?: string | null;
          id?: string;
          stage_configuration?: Json | null;
          stage_name?: string;
          stage_status?: string | null;
          stage_type?: string | null;
          start_time?: string | null;
          success_criteria?: Json | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "competition_stages_competition_id_fkey";
            columns: ["competition_id"];
            isOneToOne: false;
            referencedRelation: "agent_competitions";
            referencedColumns: ["id"];
          },
        ];
      };
      games: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          display_name: string;
          game_configuration: Json | null;
          game_type: string | null;
          graph_id: string | null;
          id: string;
          is_active: boolean | null;
          name: string;
          rules_definition: Json | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name: string;
          game_configuration?: Json | null;
          game_type?: string | null;
          graph_id?: string | null;
          id?: string;
          is_active?: boolean | null;
          name: string;
          rules_definition?: Json | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name?: string;
          game_configuration?: Json | null;
          game_type?: string | null;
          graph_id?: string | null;
          id?: string;
          is_active?: boolean | null;
          name?: string;
          rules_definition?: Json | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      match_participants: {
        Row: {
          agent_id: string;
          credits_earned: number | null;
          id: string;
          joined_at: string | null;
          match_id: string;
          match_outcome: string | null;
          player_performance: Json | null;
          user_id: string;
        };
        Insert: {
          agent_id: string;
          credits_earned?: number | null;
          id?: string;
          joined_at?: string | null;
          match_id: string;
          match_outcome?: string | null;
          player_performance?: Json | null;
          user_id: string;
        };
        Update: {
          agent_id?: string;
          credits_earned?: number | null;
          id?: string;
          joined_at?: string | null;
          match_id?: string;
          match_outcome?: string | null;
          player_performance?: Json | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "match_participants_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
        ];
      };
      matches: {
        Row: {
          base_credit_reward: number | null;
          competition_id: string | null;
          created_at: string | null;
          end_time: string | null;
          id: string;
          match_configuration: Json | null;
          match_logs: Json | null;
          match_result: Json | null;
          match_type: string;
          start_time: string | null;
          tournament_id: string | null;
          winner_agent_id: string | null;
          winner_id: string | null;
        };
        Insert: {
          base_credit_reward?: number | null;
          competition_id?: string | null;
          created_at?: string | null;
          end_time?: string | null;
          id?: string;
          match_configuration?: Json | null;
          match_logs?: Json | null;
          match_result?: Json | null;
          match_type: string;
          start_time?: string | null;
          tournament_id?: string | null;
          winner_agent_id?: string | null;
          winner_id?: string | null;
        };
        Update: {
          base_credit_reward?: number | null;
          competition_id?: string | null;
          created_at?: string | null;
          end_time?: string | null;
          id?: string;
          match_configuration?: Json | null;
          match_logs?: Json | null;
          match_result?: Json | null;
          match_type?: string;
          start_time?: string | null;
          tournament_id?: string | null;
          winner_agent_id?: string | null;
          winner_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "matches_competition_id_fkey";
            columns: ["competition_id"];
            isOneToOne: false;
            referencedRelation: "agent_competitions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      player_credit_transactions: {
        Row: {
          amount: number;
          created_at: string | null;
          description: string | null;
          id: string;
          source_match_id: string | null;
          source_prediction_id: string | null;
          source_tournament_id: string | null;
          target_user_id: string | null;
          transaction_type: string;
          user_id: string;
        };
        Insert: {
          amount: number;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          source_match_id?: string | null;
          source_prediction_id?: string | null;
          source_tournament_id?: string | null;
          target_user_id?: string | null;
          transaction_type: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string | null;
          description?: string | null;
          id?: string;
          source_match_id?: string | null;
          source_prediction_id?: string | null;
          source_tournament_id?: string | null;
          target_user_id?: string | null;
          transaction_type?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "player_credit_transactions_source_match_id_fkey";
            columns: ["source_match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "player_credit_transactions_source_prediction_id_fkey";
            columns: ["source_prediction_id"];
            isOneToOne: false;
            referencedRelation: "prediction_events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "player_credit_transactions_source_tournament_id_fkey";
            columns: ["source_tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      prediction_events: {
        Row: {
          created_at: string | null;
          current_probability: number | null;
          current_status: string | null;
          event_description: string | null;
          event_metadata: Json | null;
          event_name: string;
          id: string;
          market_id: string;
          resolution_criteria: Json | null;
          resolution_deadline: string | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          current_probability?: number | null;
          current_status?: string | null;
          event_description?: string | null;
          event_metadata?: Json | null;
          event_name: string;
          id?: string;
          market_id: string;
          resolution_criteria?: Json | null;
          resolution_deadline?: string | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          current_probability?: number | null;
          current_status?: string | null;
          event_description?: string | null;
          event_metadata?: Json | null;
          event_name?: string;
          id?: string;
          market_id?: string;
          resolution_criteria?: Json | null;
          resolution_deadline?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "prediction_events_market_id_fkey";
            columns: ["market_id"];
            isOneToOne: false;
            referencedRelation: "predictions_markets";
            referencedColumns: ["id"];
          },
        ];
      };
      predictions_markets: {
        Row: {
          base_liquidity: number | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          id: string;
          market_close: string | null;
          market_configuration: Json | null;
          market_open: string | null;
          market_status: string | null;
          market_type: string | null;
          name: string;
          resolution_mechanism: Json | null;
          updated_at: string | null;
        };
        Insert: {
          base_liquidity?: number | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          market_close?: string | null;
          market_configuration?: Json | null;
          market_open?: string | null;
          market_status?: string | null;
          market_type?: string | null;
          name: string;
          resolution_mechanism?: Json | null;
          updated_at?: string | null;
        };
        Update: {
          base_liquidity?: number | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          id?: string;
          market_close?: string | null;
          market_configuration?: Json | null;
          market_open?: string | null;
          market_status?: string | null;
          market_type?: string | null;
          name?: string;
          resolution_mechanism?: Json | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      tournament_participants: {
        Row: {
          agent_id: string;
          id: string;
          registered_at: string | null;
          registration_status: string | null;
          tournament_id: string;
          user_id: string;
        };
        Insert: {
          agent_id: string;
          id?: string;
          registered_at?: string | null;
          registration_status?: string | null;
          tournament_id: string;
          user_id: string;
        };
        Update: {
          agent_id?: string;
          id?: string;
          registered_at?: string | null;
          registration_status?: string | null;
          tournament_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tournament_participants_tournament_id_fkey";
            columns: ["tournament_id"];
            isOneToOne: false;
            referencedRelation: "tournaments";
            referencedColumns: ["id"];
          },
        ];
      };
      tournaments: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          end_time: string | null;
          game_id: string;
          id: string;
          max_participants: number | null;
          name: string;
          prize_pool: number | null;
          start_time: string | null;
          status: string | null;
          tournament_configuration: Json | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          end_time?: string | null;
          game_id: string;
          id?: string;
          max_participants?: number | null;
          name: string;
          prize_pool?: number | null;
          start_time?: string | null;
          status?: string | null;
          tournament_configuration?: Json | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          end_time?: string | null;
          game_id?: string;
          id?: string;
          max_participants?: number | null;
          name?: string;
          prize_pool?: number | null;
          start_time?: string | null;
          status?: string | null;
          tournament_configuration?: Json | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tournaments_game_id_fkey";
            columns: ["game_id"];
            isOneToOne: false;
            referencedRelation: "games";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  models: {
    Tables: {
      embedding_models: {
        Row: {
          created_at: string | null;
          description: string | null;
          dimensions: number | null;
          display_name: string;
          id: string;
          is_active: boolean | null;
          max_input_tokens: number | null;
          model_id: string;
          name: string;
          provider_id: string;
          supports_batch: boolean | null;
          supports_query_mapping: boolean | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          dimensions?: number | null;
          display_name: string;
          id?: string;
          is_active?: boolean | null;
          max_input_tokens?: number | null;
          model_id: string;
          name: string;
          provider_id: string;
          supports_batch?: boolean | null;
          supports_query_mapping?: boolean | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          dimensions?: number | null;
          display_name?: string;
          id?: string;
          is_active?: boolean | null;
          max_input_tokens?: number | null;
          model_id?: string;
          name?: string;
          provider_id?: string;
          supports_batch?: boolean | null;
          supports_query_mapping?: boolean | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "embedding_models_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          },
        ];
      };
      embedding_pricing: {
        Row: {
          batch_cost_per_token: number | null;
          created_at: string | null;
          currency: string | null;
          id: string;
          input_cost_per_token: number | null;
          model_id: string;
          updated_at: string | null;
        };
        Insert: {
          batch_cost_per_token?: number | null;
          created_at?: string | null;
          currency?: string | null;
          id?: string;
          input_cost_per_token?: number | null;
          model_id: string;
          updated_at?: string | null;
        };
        Update: {
          batch_cost_per_token?: number | null;
          created_at?: string | null;
          currency?: string | null;
          id?: string;
          input_cost_per_token?: number | null;
          model_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "embedding_pricing_model_id_fkey";
            columns: ["model_id"];
            isOneToOne: false;
            referencedRelation: "embedding_models";
            referencedColumns: ["id"];
          },
        ];
      };
      llm_capabilities: {
        Row: {
          capability_matrix: Json | null;
          created_at: string | null;
          domain_expertise: Json | null;
          id: string;
          model_id: string;
          supports_function_calling: boolean | null;
          supports_system_messages: boolean | null;
          supports_vision: boolean | null;
          updated_at: string | null;
        };
        Insert: {
          capability_matrix?: Json | null;
          created_at?: string | null;
          domain_expertise?: Json | null;
          id?: string;
          model_id: string;
          supports_function_calling?: boolean | null;
          supports_system_messages?: boolean | null;
          supports_vision?: boolean | null;
          updated_at?: string | null;
        };
        Update: {
          capability_matrix?: Json | null;
          created_at?: string | null;
          domain_expertise?: Json | null;
          id?: string;
          model_id?: string;
          supports_function_calling?: boolean | null;
          supports_system_messages?: boolean | null;
          supports_vision?: boolean | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "llm_capabilities_model_id_fkey";
            columns: ["model_id"];
            isOneToOne: false;
            referencedRelation: "llm_models";
            referencedColumns: ["id"];
          },
        ];
      };
      llm_models: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          is_active: boolean | null;
          litellm_provider: string | null;
          max_input_tokens: number | null;
          max_output_tokens: number | null;
          max_tokens: number | null;
          mode: string | null;
          model_id: string;
          name: string;
          provider_id: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          is_active?: boolean | null;
          litellm_provider?: string | null;
          max_input_tokens?: number | null;
          max_output_tokens?: number | null;
          max_tokens?: number | null;
          mode?: string | null;
          model_id: string;
          name: string;
          provider_id: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          is_active?: boolean | null;
          litellm_provider?: string | null;
          max_input_tokens?: number | null;
          max_output_tokens?: number | null;
          max_tokens?: number | null;
          mode?: string | null;
          model_id?: string;
          name?: string;
          provider_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "llm_models_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          },
        ];
      };
      llm_pricing: {
        Row: {
          created_at: string | null;
          currency: string | null;
          id: string;
          input_cost_per_token: number | null;
          model_id: string;
          output_cost_per_token: number | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          currency?: string | null;
          id?: string;
          input_cost_per_token?: number | null;
          model_id: string;
          output_cost_per_token?: number | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          currency?: string | null;
          id?: string;
          input_cost_per_token?: number | null;
          model_id?: string;
          output_cost_per_token?: number | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "llm_pricing_model_id_fkey";
            columns: ["model_id"];
            isOneToOne: false;
            referencedRelation: "llm_models";
            referencedColumns: ["id"];
          },
        ];
      };
      provider_types: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      providers: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          display_name: string;
          icon_url: string | null;
          id: string;
          is_available: boolean | null;
          name: string;
          type_id: string;
          updated_at: string | null;
          vault_secret_id: string | null;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name: string;
          icon_url?: string | null;
          id?: string;
          is_available?: boolean | null;
          name: string;
          type_id: string;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name?: string;
          icon_url?: string | null;
          id?: string;
          is_available?: boolean | null;
          name?: string;
          type_id?: string;
          updated_at?: string | null;
          vault_secret_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "providers_type_id_fkey";
            columns: ["type_id"];
            isOneToOne: false;
            referencedRelation: "provider_types";
            referencedColumns: ["id"];
          },
        ];
      };
      retriever_configurations: {
        Row: {
          config: Json | null;
          created_at: string | null;
          created_by: string | null;
          display_name: string;
          id: string;
          k: number | null;
          name: string;
          search_type: string | null;
          type_id: string;
          updated_at: string | null;
          vectorstore_id: string | null;
        };
        Insert: {
          config?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          display_name: string;
          id?: string;
          k?: number | null;
          name: string;
          search_type?: string | null;
          type_id: string;
          updated_at?: string | null;
          vectorstore_id?: string | null;
        };
        Update: {
          config?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          display_name?: string;
          id?: string;
          k?: number | null;
          name?: string;
          search_type?: string | null;
          type_id?: string;
          updated_at?: string | null;
          vectorstore_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "retriever_configurations_type_id_fkey";
            columns: ["type_id"];
            isOneToOne: false;
            referencedRelation: "retriever_types";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "retriever_configurations_vectorstore_id_fkey";
            columns: ["vectorstore_id"];
            isOneToOne: false;
            referencedRelation: "vectorstore_configurations";
            referencedColumns: ["id"];
          },
        ];
      };
      retriever_types: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      vectorstore_configurations: {
        Row: {
          config: Json | null;
          connection_string: string | null;
          created_at: string | null;
          created_by: string | null;
          display_name: string;
          embedding_model_id: string | null;
          id: string;
          name: string;
          provider_id: string;
          updated_at: string | null;
        };
        Insert: {
          config?: Json | null;
          connection_string?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          display_name: string;
          embedding_model_id?: string | null;
          id?: string;
          name: string;
          provider_id: string;
          updated_at?: string | null;
        };
        Update: {
          config?: Json | null;
          connection_string?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          display_name?: string;
          embedding_model_id?: string | null;
          id?: string;
          name?: string;
          provider_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "vectorstore_configurations_embedding_model_id_fkey";
            columns: ["embedding_model_id"];
            isOneToOne: false;
            referencedRelation: "embedding_models";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vectorstore_configurations_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "vectorstore_providers";
            referencedColumns: ["id"];
          },
        ];
      };
      vectorstore_providers: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          is_available: boolean | null;
          name: string;
          requires_api_key: boolean | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          is_available?: boolean | null;
          name: string;
          requires_api_key?: boolean | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          is_available?: boolean | null;
          name?: string;
          requires_api_key?: boolean | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      api_keys: {
        Row: {
          api_key: string;
          created_at: string | null;
          expires_at: string | null;
          id: string;
          is_active: boolean | null;
          last_used_at: string | null;
          name: string;
          scopes: Json | null;
          user_id: string;
        };
        Insert: {
          api_key: string;
          created_at?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          last_used_at?: string | null;
          name: string;
          scopes?: Json | null;
          user_id: string;
        };
        Update: {
          api_key?: string;
          created_at?: string | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean | null;
          last_used_at?: string | null;
          name?: string;
          scopes?: Json | null;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          display_name: string | null;
          id: string;
          updated_at: string;
          username: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          id: string;
          updated_at?: string;
          username?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          updated_at?: string;
          username?: string | null;
        };
        Relationships: [];
      };
      team_members: {
        Row: {
          id: string;
          joined_at: string | null;
          role: string | null;
          team_id: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          joined_at?: string | null;
          role?: string | null;
          team_id: string;
          user_id: string;
        };
        Update: {
          id?: string;
          joined_at?: string | null;
          role?: string | null;
          team_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      teams: {
        Row: {
          created_at: string | null;
          description: string | null;
          id: string;
          name: string;
          owner_id: string;
          team_configuration: Json | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name: string;
          owner_id: string;
          team_configuration?: Json | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          id?: string;
          name?: string;
          owner_id?: string;
          team_configuration?: Json | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      threads: {
        Row: {
          created_at: string | null;
          id: string;
          metadata: Json | null;
          name: string | null;
          thread_id: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          metadata?: Json | null;
          name?: string | null;
          thread_id: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          metadata?: Json | null;
          name?: string | null;
          thread_id?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      user_profiles: {
        Row: {
          achievement_badges: Json | null;
          created_at: string | null;
          id: string;
          personal_info: Json | null;
          preferences: Json | null;
          total_credits: number | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          achievement_badges?: Json | null;
          created_at?: string | null;
          id?: string;
          personal_info?: Json | null;
          preferences?: Json | null;
          total_credits?: number | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          achievement_badges?: Json | null;
          created_at?: string | null;
          id?: string;
          personal_info?: Json | null;
          preferences?: Json | null;
          total_credits?: number | null;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      execute_sql: {
        Args: { sql: string };
        Returns: Json;
      };
      get_vault_secret: {
        Args: { secret_id: string };
        Returns: string;
      };
      get_vault_secret_by_name: {
        Args: { secret_name: string };
        Returns: string;
      };
      gtrgm_compress: {
        Args: { "": unknown };
        Returns: unknown;
      };
      gtrgm_decompress: {
        Args: { "": unknown };
        Returns: unknown;
      };
      gtrgm_in: {
        Args: { "": unknown };
        Returns: unknown;
      };
      gtrgm_options: {
        Args: { "": unknown };
        Returns: undefined;
      };
      gtrgm_out: {
        Args: { "": unknown };
        Returns: unknown;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      set_limit: {
        Args: { "": number };
        Returns: number;
      };
      show_limit: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      show_trgm: {
        Args: { "": string };
        Returns: string[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  registry: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  tools: {
    Tables: {
      categories: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      toolkit_tools: {
        Row: {
          created_at: string | null;
          id: string;
          tool_id: string;
          toolkit_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          tool_id: string;
          toolkit_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          tool_id?: string;
          toolkit_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "toolkit_tools_tool_id_fkey";
            columns: ["tool_id"];
            isOneToOne: false;
            referencedRelation: "tools";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "toolkit_tools_toolkit_id_fkey";
            columns: ["toolkit_id"];
            isOneToOne: false;
            referencedRelation: "toolkits";
            referencedColumns: ["id"];
          },
        ];
      };
      toolkits: {
        Row: {
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          display_name: string;
          id: string;
          is_public: boolean | null;
          name: string;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          is_public?: boolean | null;
          name: string;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          is_public?: boolean | null;
          name?: string;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      tools: {
        Row: {
          category_id: string;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          display_name: string;
          function_name: string | null;
          id: string;
          input_schema: Json | null;
          is_experimental: boolean | null;
          is_public: boolean | null;
          name: string;
          output_schema: Json | null;
          source_code: string | null;
          updated_at: string | null;
        };
        Insert: {
          category_id: string;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name: string;
          function_name?: string | null;
          id?: string;
          input_schema?: Json | null;
          is_experimental?: boolean | null;
          is_public?: boolean | null;
          name: string;
          output_schema?: Json | null;
          source_code?: string | null;
          updated_at?: string | null;
        };
        Update: {
          category_id?: string;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name?: string;
          function_name?: string | null;
          id?: string;
          input_schema?: Json | null;
          is_experimental?: boolean | null;
          is_public?: boolean | null;
          name?: string;
          output_schema?: Json | null;
          source_code?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tools_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  vault: {
    Tables: {
      secrets: {
        Row: {
          created_at: string;
          description: string;
          id: string;
          key_id: string | null;
          name: string | null;
          nonce: string | null;
          secret: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string;
          id?: string;
          key_id?: string | null;
          name?: string | null;
          nonce?: string | null;
          secret: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          id?: string;
          key_id?: string | null;
          name?: string | null;
          nonce?: string | null;
          secret?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      decrypted_secrets: {
        Row: {
          created_at: string | null;
          decrypted_secret: string | null;
          description: string | null;
          id: string | null;
          key_id: string | null;
          name: string | null;
          nonce: string | null;
          secret: string | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          decrypted_secret?: never;
          description?: string | null;
          id?: string | null;
          key_id?: string | null;
          name?: string | null;
          nonce?: string | null;
          secret?: string | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          decrypted_secret?: never;
          description?: string | null;
          id?: string | null;
          key_id?: string | null;
          name?: string | null;
          nonce?: string | null;
          secret?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      create_secret: {
        Args: {
          new_secret: string;
          new_name?: string;
          new_description?: string;
          new_key_id?: string;
        };
        Returns: string;
      };
      update_secret: {
        Args: {
          secret_id: string;
          new_secret?: string;
          new_name?: string;
          new_description?: string;
          new_key_id?: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  workflows: {
    Tables: {
      edge_types: {
        Row: {
          created_at: string | null;
          description: string | null;
          display_name: string;
          id: string;
          name: string;
        };
        Insert: {
          created_at?: string | null;
          description?: string | null;
          display_name: string;
          id?: string;
          name: string;
        };
        Update: {
          created_at?: string | null;
          description?: string | null;
          display_name?: string;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      edges: {
        Row: {
          condition_code: string | null;
          created_at: string | null;
          created_by: string | null;
          from_node_id: string;
          graph_id: string;
          id: string;
          to_node_id: string;
          type_id: string;
          updated_at: string | null;
        };
        Insert: {
          condition_code?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          from_node_id: string;
          graph_id: string;
          id?: string;
          to_node_id: string;
          type_id: string;
          updated_at?: string | null;
        };
        Update: {
          condition_code?: string | null;
          created_at?: string | null;
          created_by?: string | null;
          from_node_id?: string;
          graph_id?: string;
          id?: string;
          to_node_id?: string;
          type_id?: string;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "edges_graph_id_fkey";
            columns: ["graph_id"];
            isOneToOne: false;
            referencedRelation: "graphs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "edges_type_id_fkey";
            columns: ["type_id"];
            isOneToOne: false;
            referencedRelation: "edge_types";
            referencedColumns: ["id"];
          },
        ];
      };
      graph_nodes: {
        Row: {
          created_at: string | null;
          graph_id: string;
          id: string;
          node_id: string;
          position_data: Json | null;
        };
        Insert: {
          created_at?: string | null;
          graph_id: string;
          id?: string;
          node_id: string;
          position_data?: Json | null;
        };
        Update: {
          created_at?: string | null;
          graph_id?: string;
          id?: string;
          node_id?: string;
          position_data?: Json | null;
        };
        Relationships: [
          {
            foreignKeyName: "graph_nodes_graph_id_fkey";
            columns: ["graph_id"];
            isOneToOne: false;
            referencedRelation: "graphs";
            referencedColumns: ["id"];
          },
        ];
      };
      graphs: {
        Row: {
          config: Json | null;
          created_at: string | null;
          created_by: string | null;
          description: string | null;
          display_name: string;
          entry_node_id: string | null;
          id: string;
          input_schema_id: string | null;
          is_public: boolean | null;
          name: string;
          output_schema_id: string | null;
          state_schema_id: string | null;
          updated_at: string | null;
        };
        Insert: {
          config?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name: string;
          entry_node_id?: string | null;
          id?: string;
          input_schema_id?: string | null;
          is_public?: boolean | null;
          name: string;
          output_schema_id?: string | null;
          state_schema_id?: string | null;
          updated_at?: string | null;
        };
        Update: {
          config?: Json | null;
          created_at?: string | null;
          created_by?: string | null;
          description?: string | null;
          display_name?: string;
          entry_node_id?: string | null;
          id?: string;
          input_schema_id?: string | null;
          is_public?: boolean | null;
          name?: string;
          output_schema_id?: string | null;
          state_schema_id?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  agents: {
    Enums: {
      model_mode: [
        "chat",
        "embedding",
        "completion",
        "image_generation",
        "audio_transcription",
        "audio_speech",
        "moderation",
        "rerank",
      ],
    },
  },
  audit: {
    Enums: {},
  },
  components: {
    Enums: {},
  },
  config: {
    Enums: {},
  },
  engines: {
    Enums: {},
  },
  games: {
    Enums: {},
  },
  models: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
  registry: {
    Enums: {},
  },
  tools: {
    Enums: {},
  },
  vault: {
    Enums: {},
  },
  workflows: {
    Enums: {},
  },
} as const;
