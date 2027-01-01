import "server-only";
import { createHmac } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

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

/** Отдельный ключ для каждой задачи, чтобы сам секретный ключ нигде не использовался напрямую. */
export const keyFor = (purpose: "ticket" | "client") => createHmac("sha256", secret("SUPABASE_SECRET_KEY")).update(`medas:${purpose}`).digest("hex");
