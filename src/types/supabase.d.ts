import { Database as BaseDatabase } from '@/lib/database.types';
import { SupabaseClient } from '@supabase/supabase-js';

// Use this to add custom tables to the Database type
declare module '@supabase/supabase-js' {
  export interface Database extends BaseDatabase {
    public: {
      Tables: {
        chat_votes: {
          Row: {
            id: string;
            message_id: string;
            user_id: string;
            thread_id: string;
            value: 'up' | 'down';
            created_at: string;
          };
          Insert: {
            id?: string;
            message_id: string;
            user_id: string;
            thread_id: string;
            value: 'up' | 'down';
            created_at?: string;
          };
          Update: {
            id?: string;
            message_id?: string;
            user_id?: string;
            thread_id?: string;
            value?: 'up' | 'down';
            created_at?: string;
          };
        };
      };
      Views: {
        [key: string]: {
          Row: Record<string, unknown>;
        };
      };
    };
    chats: {
      Tables: {
        messages: {
          Row: {
            id: string;
            thread_id: string;
            user_id: string;
            content: string;
            created_at: string;
          };
          Insert: {
            id?: string;
            thread_id: string;
            user_id: string;
            content: string;
            created_at?: string;
          };
          Update: {
            id?: string;
            thread_id?: string;
            user_id?: string;
            content?: string;
            created_at?: string;
          };
        };
        votes: {
          Row: {
            id: string;
            message_id: string;
            user_id: string;
            value: 'up' | 'down';
            created_at: string;
          };
          Insert: {
            id?: string;
            message_id: string;
            user_id: string;
            value: 'up' | 'down';
            created_at?: string;
          };
          Update: {
            id?: string;
            message_id?: string;
            user_id?: string;
            value?: 'up' | 'down';
            created_at?: string;
          };
        };
      };
      Views: {
        [key: string]: {
          Row: Record<string, unknown>;
        };
      };
    };
  }
}

// Extend the TypeScript types for the Supabase client
declare global {
  interface Window {
    supabase: SupabaseClient;
  }
} 