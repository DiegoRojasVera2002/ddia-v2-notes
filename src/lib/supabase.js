import { createBrowserClient } from '@supabase/ssr';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client = null;
// Sin variables de entorno la app funciona igual, guardando solo en este navegador.
export const authEnabled = Boolean(url && key);
export function supabase() {
  if (!authEnabled) return null;
  if (!client) client = createBrowserClient(url, key);
  return client;
}
