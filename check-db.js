require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function main() {
  try {
    // Check if 'chat_threads' table exists
    const { data: chatThreads, error: chatError } = await supabase
      .from('chat_threads')
      .select('*')
      .limit(1);
    
    console.log('chat_threads exists:', chatError ? false : true);
    if (chatError) console.log('chat_threads error:', chatError.message);
    
    // Check if 'threads' table exists
    const { data: threads, error: threadsError } = await supabase
      .from('threads')
      .select('*')
      .limit(1);
    
    console.log('threads exists:', threadsError ? false : true);
    if (threadsError) console.log('threads error:', threadsError.message);
    
    // Try to list all tables
    const { data: tables, error: tablesError } = await supabase
      .rpc('execute_sql', { 
        sql: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
      });
    
    if (tables) {
      console.log('Available tables:', tables);
    } else {
      console.log('Tables error:', tablesError);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

main(); 