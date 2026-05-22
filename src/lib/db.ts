import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl) {
  throw new Error('Falta NEXT_PUBLIC_SUPABASE_URL en .env.local');
}

if (!supabaseServiceKey) {
  throw new Error('Falta SUPABASE_SERVICE_KEY en .env.local');
}

// Cliente privado para usar SOLO en rutas API del servidor
export const supabaseAdmin = createClient(
  supabaseUrl.trim(),
  supabaseServiceKey.trim()
);