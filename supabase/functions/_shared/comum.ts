// Utilitários compartilhados pelas Edge Functions de acesso (login e reenviar-confirmacao).
import { createClient } from "npm:@supabase/supabase-js@2";

export const cabecalhosCors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cabecalhosCors, "Content-Type": "application/json" },
  });
}

// Variáveis de ambiente fornecidas pelo Supabase às Edge Functions.
function ambiente(nome: string): string {
  const valor = Deno.env.get(nome);
  if (!valor) throw new Error(`Variável de ambiente ausente: ${nome}`);
  return valor;
}

const opcoes = { auth: { persistSession: false, autoRefreshToken: false } };

// Cliente com a chave pública: faz o login de verdade.
export function clientePublico() {
  return createClient(ambiente("SUPABASE_URL"), ambiente("SUPABASE_ANON_KEY"), opcoes);
}

// Cliente de serviço: só para achar o e-mail pelo usuário. Nunca vai para o front.
function clienteServico() {
  return createClient(ambiente("SUPABASE_URL"), ambiente("SUPABASE_SERVICE_ROLE_KEY"), opcoes);
}

// Resolve o identificador (e-mail ou usuário) para o e-mail. Devolve null se não existir.
export async function resolverEmail(identificador: unknown): Promise<string | null> {
  if (typeof identificador !== "string") return null;
  const valor = identificador.trim().toLowerCase();
  if (valor === "" || valor.length > 254) return null;
  if (valor.includes("@")) return valor;
  const { data, error } = await clienteServico()
    .from("professor")
    .select("email")
    .eq("usuario", valor)
    .maybeSingle();
  if (error || !data) return null;
  return data.email;
}

export async function lerCorpo(req: Request): Promise<Record<string, unknown>> {
  try {
    const corpo = await req.json();
    return corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
