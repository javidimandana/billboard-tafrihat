import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'متغیرهای Supabase تنظیم نشدن. فایل .env.local رو بساز و مقادیرش رو از پنل Supabase بردار.'
  );
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');
