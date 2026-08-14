import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ywuvbtkspwaguuuofngm.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3dXZidGtzcHdhZ3V1dW9mbmdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY2ODMxOTYsImV4cCI6MjEwMjI1OTE5Nn0.4VJ9loJconjNOQFb8GaK-H-00MRCpxY45hEoz7LSYVI';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseAnonKey.trim() !== ''
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

