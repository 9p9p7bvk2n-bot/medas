import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { deriveKey } from "../secrets";

// Секретный ключ читается только здесь. «server-only» не даст этому файлу попасть в код для гостя.
function secret(name: "SUPABASE_URL" | "SUPABASE_SECRET_KEY"): string {
  const value = process.env[name];
  if (!value) throw new Error(`В .env не заполнено ${name}`);
  return value;
}

let client: SupabaseClient | undefined;

export function db(): SupabaseClient {
  client ??= createClient(secret("SUPABASE_URL"), secret("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8_000) }) },
  });
  return client;
}

export const keyFor = (purpose: Parameters<typeof deriveKey>[1]) => deriveKey(secret("SUPABASE_SECRET_KEY"), purpose);
