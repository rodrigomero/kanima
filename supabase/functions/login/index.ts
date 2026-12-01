// Login por nome de usuário ou e-mail. Nunca devolve o e-mail nem dados do usuário.
import { cabecalhosCors, clientePublico, json, lerCorpo, resolverEmail } from "../_shared/comum.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cabecalhosCors });
  if (req.method !== "POST") return json({ erro: "credenciais" }, 405);

  const { identificador, senha } = await lerCorpo(req);
  if (typeof senha !== "string" || senha === "") return json({ erro: "credenciais" }, 401);

  const email = await resolverEmail(identificador);
  if (!email) return json({ erro: "credenciais" }, 401);

  const { data, error } = await clientePublico().auth.signInWithPassword({ email, password: senha });

  if (error || !data.session) {
    if (error?.code === "email_not_confirmed") return json({ erro: "email_nao_confirmado" }, 403);
    if (error?.status === 429 || error?.code === "over_request_rate_limit") {
      return json({ erro: "muitas_tentativas" }, 429);
    }
    return json({ erro: "credenciais" }, 401);
  }

  return json({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });
});
