// Motor de cruzamento de dados do Radar.
// Junta o que veio de todas as fontes, remove duplicados, agrupa a MESMA
// noticia publicada por fontes diferentes (confirmacao cruzada) e resume
// o que saiu hoje sobre o termo.

const PARADAS = new Set(
  "a o e de da do das dos em no na nos nas um uma uns umas para por com sem que se ao aos as os é foi ser são como mais mas ou já não seu sua seus suas ele ela eles elas isso esse essa este esta".split(" ")
);

export function tokens(texto) {
  return new Set(
    texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter((p) => p.length > 2 && !PARADAS.has(p))
  );
}

function similaridade(a, b) {
  if (!a.size || !b.size) return 0;
  let comuns = 0;
  for (const t of a) if (b.has(t)) comuns++;
  return comuns / Math.min(a.size, b.size); // contencao: titulo curto dentro do longo conta
}

// Agrupa itens que falam da mesma noticia (titulos parecidos).
export function agrupar(itens, limiar = 0.55) {
  const grupos = [];
  const ordenados = [...itens].sort((a, b) => b.publicadoEm - a.publicadoEm);
  for (const item of ordenados) {
    const tk = tokens(item.titulo);
    const grupo = grupos.find((g) => similaridade(tk, g.tokens) >= limiar);
    if (grupo) {
      grupo.itens.push(item);
      for (const t of tk) grupo.tokens.add(t);
    } else {
      grupos.push({ titulo: item.titulo, tokens: tk, itens: [item] });
    }
  }
  return grupos
    .map((g) => {
      const fontes = [...new Set(g.itens.map((i) => i.fonte))];
      return {
        titulo: g.titulo,
        itens: g.itens.sort((a, b) => b.publicadoEm - a.publicadoEm),
        fontes,
        // Confirmacao cruzada: quantas fontes diferentes publicaram a mesma noticia.
        confirmacoes: fontes.length,
        forca: Math.min(100, fontes.length * 25 + g.itens.length * 5),
        maisRecente: g.itens[0].publicadoEm,
      };
    })
    .sort((a, b) => b.forca - a.forca || b.maisRecente - a.maisRecente);
}

// Contagem por hora nas ultimas 24 horas (para o grafico e a previsibilidade).
export function porHora(itens, agora = new Date()) {
  const horas = Array.from({ length: 24 }, (_, i) => {
    const inicio = new Date(agora.getTime() - (23 - i) * 3600_000);
    inicio.setMinutes(0, 0, 0);
    return { inicio, quantidade: 0 };
  });
  for (const item of itens) {
    const idade = agora - item.publicadoEm;
    if (idade < 0 || idade >= 24 * 3600_000) continue;
    horas[23 - Math.floor(idade / 3600_000)].quantidade++;
  }
  return horas;
}

// Resumo do dia: numeros principais + as noticias mais confirmadas.
export function resumir(termo, itens, agora = new Date()) {
  const grupos = agrupar(itens);
  const ultimaHora = itens.filter((i) => agora - i.publicadoEm < 3600_000).length;
  const fontes = [...new Set(itens.map((i) => i.fonte))];
  const porFonte = fontes
    .map((f) => ({ fonte: f, quantidade: itens.filter((i) => i.fonte === f).length }))
    .sort((a, b) => b.quantidade - a.quantidade);
  return {
    termo,
    total: itens.length,
    ultimaHora,
    noticiasDistintas: grupos.length,
    fontes: porFonte,
    principais: grupos.slice(0, 10),
    horas: porHora(itens, agora),
  };
}
