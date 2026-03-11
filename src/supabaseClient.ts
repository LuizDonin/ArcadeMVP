import { createClient } from '@supabase/supabase-js';

const env = (import.meta as unknown as { env?: Record<string, string> }).env ?? {};
const supabaseUrl = (env.VITE_SUPABASE_URL as string) ?? '';
const supabaseAnonKey = (env.VITE_SUPABASE_ANON_KEY as string) ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Arcade] Supabase: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env para persistir demandas no Supabase.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
