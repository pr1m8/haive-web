// Enhanced database types for better type safety

export interface ChatThread {
  id: string;
  user_id: string;
  title: string;
  model_id: string;
  visibility: 'private' | 'public' | 'team';
  created_at: string;
  updated_at: string;
  last_message_at: string;
}

export interface ChatMessage {
  id: string;
  thread_id: string;
  user_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  personal_info: Record<string, any>;
  preferences: Record<string, any>;
  total_credits: number;
  achievement_badges: any[];
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  team_configuration: Record<string, any>;
  created_at: string | null;
  updated_at: string | null;
}

// Extend the default Supabase types with our custom schemas
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_profiles: {
        Row: UserProfile;
        Insert: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<UserProfile>;
      };
      teams: {
        Row: Team;
        Insert: Omit<Team, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Team>;
      };
    };
    Views: {
      chat_threads: {
        Row: ChatThread;
      };
      chat_messages: {
        Row: ChatMessage;
      };
    };
  };
}

// Helper type for Supabase client
export type TypedSupabaseClient = any; // We'll improve this incrementally