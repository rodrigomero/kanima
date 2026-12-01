// Reenvia o e-mail de confirmação do cadastro. Sempre responde 200, exista a conta ou não.
import { cabecalhosCors, clientePublico, json, lerCorpo, resolverEmail } from "../_shared/comum.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cabecalhosCors });

  try {
    const { identificador } = await lerCorpo(req);
    const email = await resolverEmail(identificador);
    if (email) await clientePublico().auth.resend({ type: "signup", email });
  } catch {
    // Silencioso de propósito: a resposta nunca revela se a conta existe.
  }
  return json({ ok: true });
});
