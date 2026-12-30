// Página de login dos agentes de IA (OAuth com PKCE). A pessoa cola a chave criada no aplicativo;
// o servidor confere a chave e o destino e devolve o endereço para voltar ao agente.
(() => {
  const SERVIDOR = "https://eifivxgtgprxmugogopy.supabase.co/functions/v1/mcp/autorizar";
  const p = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  let destino = null;
  try { destino = new URL(p.get("redirect_uri")); } catch { /* link incompleto */ }
  if (!destino || p.get("response_type") !== "code" || !p.get("code_challenge") || p.get("code_challenge_method") !== "S256") {
    $("texto").textContent = "Abra esta página pelo seu agente de IA (por exemplo, em grok.com/connectors). O link está incompleto.";
    return;
  }
  $("texto").textContent = "";
  const forte = document.createElement("strong");
  forte.textContent = destino.hostname;
  $("texto").append(forte, " quer acessar as suas demandas. Continue só se foi você que começou esta conexão.");
  $("form").hidden = false;
  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("botao").disabled = true; $("erro").hidden = true;
    try {
      const r = await fetch(SERVIDOR, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chave: $("chave").value.trim(), redirect_uri: p.get("redirect_uri"),
          code_challenge: p.get("code_challenge"), state: p.get("state") ?? "",
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro || "Não foi possível autorizar.");
      location.assign(d.destino);
    } catch (err) {
      $("erro").textContent = err instanceof TypeError ? "Sem conexão com o servidor. Tente de novo." : err.message;
      $("erro").hidden = false; $("botao").disabled = false;
    }
  });
})();
