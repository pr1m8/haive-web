#!/usr/bin/env node

/**
 * Environment Variable Checker
 * Ensures all required environment variables are set
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_ENV_VARS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
];

const OPTIONAL_ENV_VARS = [
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
  'HAIVE_API_URL',
  'HAIVE_API_KEY',
];

function checkEnvVars() {
  console.log('🔍 Checking environment variables...\n');
  
  const missing = [];
  const found = [];
  const optional = [];
  
  // Check required vars
  REQUIRED_ENV_VARS.forEach(varName => {
    if (process.env[varName]) {
      found.push(varName);
    } else {
      missing.push(varName);
    }
  });
  
  // Check optional vars
  OPTIONAL_ENV_VARS.forEach(varName => {
    if (process.env[varName]) {
      optional.push(`✅ ${varName}`);
    } else {
      optional.push(`⚪ ${varName} (not set)`);
    }
  });
  
  // Report results
  if (found.length > 0) {
    console.log('✅ Required variables found:');
    found.forEach(v => console.log(`   - ${v}`));
    console.log('');
  }
  
  if (missing.length > 0) {
    console.log('❌ Missing required variables:');
    missing.forEach(v => console.log(`   - ${v}`));
    console.log('');
    console.log('📝 Please set these in your .env.local file');
    console.log('   See .env.example for reference\n');
    process.exit(1);
  }
  
  console.log('📦 Optional variables:');
  optional.forEach(v => console.log(`   ${v}`));
  console.log('');
  
  console.log('✨ Environment check passed!\n');
}

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('⚠️  No .env.local file found!');
  console.log('📝 Creating from .env.example...\n');
  
  const examplePath = path.join(process.cwd(), '.env.example');
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, envPath);
    console.log('✅ Created .env.local from .env.example');
    console.log('📝 Please update it with your values\n');
    process.exit(1);
  }
}

checkEnvVars();