#!/usr/bin/env node

/**
 * Database Seed Script
 * Populates the database with sample data for development
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedDatabase() {
  console.log('🌱 Starting database seed...\n');

  try {
    // Seed AI models
    console.log('📦 Seeding AI models...');
    const models = [
      {
        provider: 'openai',
        model_id: 'gpt-4',
        name: 'GPT-4',
        description: 'Most capable GPT-4 model',
        context_length: 8192,
        input_price_per_1k: 0.03,
        output_price_per_1k: 0.06,
        capabilities: ['chat', 'code', 'reasoning'],
        is_active: true,
      },
      {
        provider: 'openai',
        model_id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        description: 'Fast and efficient model',
        context_length: 4096,
        input_price_per_1k: 0.001,
        output_price_per_1k: 0.002,
        capabilities: ['chat', 'code'],
        is_active: true,
      },
      {
        provider: 'anthropic',
        model_id: 'claude-3-opus',
        name: 'Claude 3 Opus',
        description: 'Most capable Claude model',
        context_length: 200000,
        input_price_per_1k: 0.015,
        output_price_per_1k: 0.075,
        capabilities: ['chat', 'code', 'vision', 'reasoning'],
        is_active: true,
      },
    ];

    const { error: modelsError } = await supabase
      .from('models')
      .upsert(models, { onConflict: 'provider,model_id' });

    if (modelsError) {
      console.error('Error seeding models:', modelsError);
    } else {
      console.log('✅ Models seeded successfully');
    }

    // Add more seed data here as needed
    // - Sample users (for development only)
    // - Sample chat threads
    // - Sample teams
    // - etc.

    console.log('\n✨ Database seeding completed!');
    
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();