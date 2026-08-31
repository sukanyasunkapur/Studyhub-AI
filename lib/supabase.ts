/**
 * lib/supabase.ts
 * Supabase client helpers for SSR and Browser
 */

import { createBrowserClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

const getEnv = (key: string, fallback: string) => {
  const val = process.env[key];
  if (!val || val.includes("your_") || val.includes("placeholder")) return fallback;
  return val;
};

const supabaseUrl = getEnv("NEXT_PUBLIC_SUPABASE_URL", "https://your-project.supabase.co");
const supabaseAnonKey = getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "your-anon-key");

/**
 * For use in the browser (client components)
 */
export const createClient = () => createBrowserClient(supabaseUrl, supabaseAnonKey);

/**
 * For use in Route Handlers — uses a plain supabase-js client to avoid
 * next/headers cookie issues that can crash route handlers and return HTML errors.
 * Uses the service role key when available (bypasses RLS); falls back to anon key.
 */
export function createServerSupabase() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  // Only use service key if it looks like a real JWT (starts with eyJ)
  const key = serviceKey?.startsWith("eyJ") ? serviceKey : supabaseAnonKey;
  return createSupabaseClient(supabaseUrl, key);
}

export const NOTES_BUCKET = "notes";
