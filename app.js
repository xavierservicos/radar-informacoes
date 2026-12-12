import { buscarTudo, linksSociais } from "./src/fontes.js";
import { resumir } from "./src/cruzamento.js";
import { prever } from "./src/previsibilidade.js";

const form = document.getElementById("busca");
const campo = document.getElementById("termo");
const status = document.getElementById("status");
const resultado = document.getElementById("resultado");

const hora = (d) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const escapar = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function radar(termo) {
  status.textContent = `Varrendo as fontes sobre "${termo}"...`;
  resultado.innerHTML = "";
  const { itens, status: fontes } = await buscarTudo(termo);
  const resumo = resumir(termo, itens);
  const previsao = prever(resumo);
  const maior = Math.max(1, ...resumo.horas.map((h) => h.quantidade));

  status.textContent = fontes
    .map((f) => `${f.fonte}: ${f.ok ? f.quantidade : "indisponível"}`)
    .join(" · ");

  resultado.innerHTML = `
    <section class="card">
      <div class="numeros">
        <div><b>${resumo.ultimaHora}</b><span>na última hora</span></div>
        <div><b>${resumo.total}</b><span>hoje (24h)</span></div>
        <div><b>${resumo.noticiasDistintas}</b><span>notícias distintas</span></div>
        <div><b>${resumo.fontes.length}</b><span>fontes</span></div>
      </div>
      <div class="grafico">${resumo.horas
        .map((h, i) => `<i class="${i === 23 ? "ultima" : ""}" style="height:${(h.quantidade / maior) * 100}%" title="${hora(h.inicio)}: ${h.quantidade}"></i>`)
        .join("")}</div>
      <p class="legenda">Publicações por hora nas últimas 24h (amarelo = última hora)</p>
    </section>

    <section class="card">
      <h2>🔮 Previsibilidade</h2>
      <p class="tendencia">${escapar(previsao.leitura)}</p>
      <div class="barra"><i style="width:${previsao.chanceDeEscalar}%"></i></div>
      <p class="meta">Próximas 3 horas (previsão): ${previsao.proximasHoras.join(" · ")} publicações/hora ·
      Sentimento das manchetes: ${previsao.sentimento.rotulo}</p>
    </section>

    <section class="card">
      <h2>📰 O que saiu hoje sobre ${escapar(termo)}</h2>
      ${resumo.principais
        .map(
          (g) => `<article class="noticia">
            <a href="${escapar(g.itens[0].url)}" target="_blank" rel="noopener">${escapar(g.titulo)}</a>
            <p class="meta"><span class="selo">${g.confirmacoes} fonte(s) confirmam</span>
            ${g.fontes.map(escapar).join(", ")} · ${hora(g.maisRecente)}</p>
          </article>`
        )
        .join("") || "<p>Nada encontrado nas últimas 24 horas.</p>"}
    </section>

    <section class="card">
      <h2>🔎 Ver também nas redes</h2>
      <div class="sociais">${linksSociais(termo)
        .map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.nome}</a>`)
        .join("")}</div>
      <p class="meta" style="margin-top:10px">Facebook e Instagram não liberam busca aberta para aplicativos, então o Radar abre a busca direto neles.</p>
    </section>`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  radar(campo.value.trim());
});
document.querySelectorAll(".atalhos button").forEach((b) =>
  b.addEventListener("click", () => {
    campo.value = b.dataset.termo;
    radar(b.dataset.termo);
  })
);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
