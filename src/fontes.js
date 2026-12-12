// Fontes ao vivo do Radar. Cada fonte devolve itens no mesmo formato:
// { titulo, url, fonte, tipo, publicadoEm (Date) }
// Facebook e Instagram nao liberam busca aberta por termo para aplicativos;
// para eles o Radar gera os links de busca direta (ver linksSociais).

const PROXY = "https://api.allorigins.win/raw?url=";

// GDELT: noticias do mundo inteiro, atualiza a cada 15 minutos, gratuito.
export async function buscarGDELT(termo) {
  const q = encodeURIComponent(`"${termo}"`);
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${q}&mode=artlist&format=json&timespan=1d&maxrecords=100&sort=datedesc`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("GDELT indisponivel");
  const json = await resp.json();
  return (json.articles ?? []).map((a) => ({
    titulo: a.title,
    url: a.url,
    fonte: a.domain,
    tipo: "Noticia mundial (GDELT)",
    publicadoEm: parseDataGDELT(a.seendate),
  }));
}

function parseDataGDELT(s) {
  // Formato: 20261211T233000Z
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(s ?? "");
  if (!m) return new Date();
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]));
}

// Google Noticias (RSS em portugues do Brasil) via proxy publico.
export async function buscarGoogleNoticias(termo) {
  const rss = `https://news.google.com/rss/search?q=${encodeURIComponent(termo)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
  const resp = await fetch(PROXY + encodeURIComponent(rss));
  if (!resp.ok) throw new Error("Google Noticias indisponivel");
  const xml = new DOMParser().parseFromString(await resp.text(), "text/xml");
  return [...xml.querySelectorAll("item")].map((item) => ({
    titulo: item.querySelector("title")?.textContent ?? "",
    url: item.querySelector("link")?.textContent ?? "",
    fonte: item.querySelector("source")?.textContent ?? "Google Noticias",
    tipo: "Google Noticias",
    publicadoEm: new Date(item.querySelector("pubDate")?.textContent ?? Date.now()),
  }));
}

// Reddit: o que as pessoas estao comentando agora.
export async function buscarReddit(termo) {
  const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(termo)}&sort=new&t=day&limit=50`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("Reddit indisponivel");
  const json = await resp.json();
  return (json.data?.children ?? []).map(({ data }) => ({
    titulo: data.title,
    url: `https://www.reddit.com${data.permalink}`,
    fonte: `r/${data.subreddit}`,
    tipo: "Reddit",
    publicadoEm: new Date(data.created_utc * 1000),
  }));
}

// Links de busca direta nas redes que nao liberam API aberta.
export function linksSociais(termo) {
  const q = encodeURIComponent(termo);
  return [
    { nome: "Facebook", url: `https://www.facebook.com/search/posts/?q=${q}` },
    { nome: "Instagram", url: `https://www.instagram.com/explore/search/keyword/?q=${q}` },
    { nome: "Google", url: `https://www.google.com/search?q=${q}&tbm=nws` },
    { nome: "YouTube", url: `https://www.youtube.com/results?search_query=${q}&sp=CAISAhAB` },
    { nome: "X (Twitter)", url: `https://x.com/search?q=${q}&f=live` },
  ];
}

// Busca em todas as fontes ao mesmo tempo; fonte que falhar nao derruba as outras.
export async function buscarTudo(termo) {
  const fontes = [
    ["GDELT", buscarGDELT],
    ["Google Noticias", buscarGoogleNoticias],
    ["Reddit", buscarReddit],
  ];
  const resultados = await Promise.allSettled(fontes.map(([, fn]) => fn(termo)));
  const itens = [];
  const status = [];
  resultados.forEach((r, i) => {
    if (r.status === "fulfilled") {
      itens.push(...r.value);
      status.push({ fonte: fontes[i][0], ok: true, quantidade: r.value.length });
    } else {
      status.push({ fonte: fontes[i][0], ok: false, quantidade: 0 });
    }
  });
  return { itens, status };
}
