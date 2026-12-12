// Motor de previsibilidade do Radar.
// Le o ritmo das ultimas 24 horas (velocidade e aceleracao das publicacoes),
// o sentimento das manchetes e projeta as proximas horas: o assunto esta
// esquentando, estavel ou esfriando, e qual a chance de escalar.

const POSITIVAS = "vitória vitoria conquista prêmio premio recorde sucesso inaugura inauguração inauguracao investimento crescimento avanço avanco aprova aprovado libera benefício beneficio ajuda doação doacao salva resgate campeão campeao festa celebra".split(" ");
const NEGATIVAS = "morte morto morreu acidente tragédia tragedia crime preso prisão prisao roubo assalto incêndio incendio enchente alagamento desabamento queda ferido feridos vítimas vitimas crise escândalo escandalo denúncia denuncia multa proibido fechado greve protesto violência violencia ataque".split(" ");

export function sentimento(itens) {
  let pos = 0, neg = 0;
  for (const item of itens) {
    const t = item.titulo.toLowerCase();
    for (const p of POSITIVAS) if (t.includes(p)) pos++;
    for (const n of NEGATIVAS) if (t.includes(n)) neg++;
  }
  const total = pos + neg;
  return {
    positivas: pos,
    negativas: neg,
    rotulo: total === 0 ? "neutro" : pos > neg * 1.5 ? "positivo" : neg > pos * 1.5 ? "negativo" : "misto",
  };
}

// Suavizacao exponencial simples sobre a serie horaria.
function preverProximasHoras(quantidades, quantas = 3, alfa = 0.45) {
  let nivel = quantidades[0] ?? 0;
  let tendencia = 0;
  for (let i = 1; i < quantidades.length; i++) {
    const anterior = nivel;
    nivel = alfa * quantidades[i] + (1 - alfa) * (nivel + tendencia);
    tendencia = 0.3 * (nivel - anterior) + 0.7 * tendencia;
  }
  return Array.from({ length: quantas }, (_, h) =>
    Math.max(0, Math.round(nivel + tendencia * (h + 1)))
  );
}

export function prever(resumo) {
  const q = resumo.horas.map((h) => h.quantidade);
  const ultimaHora = q[23];
  const media6h = q.slice(17, 23).reduce((a, b) => a + b, 0) / 6 || 0;
  const media24h = q.reduce((a, b) => a + b, 0) / 24 || 0;

  // Velocidade: quanto a ultima hora esta acima do ritmo normal.
  const velocidade = media6h > 0 ? ultimaHora / media6h : ultimaHora > 0 ? 3 : 0;
  // Aceleracao: ultimas 3 horas contra as 3 anteriores.
  const recentes = q.slice(21).reduce((a, b) => a + b, 0);
  const anteriores = q.slice(18, 21).reduce((a, b) => a + b, 0);
  const aceleracao = anteriores > 0 ? recentes / anteriores : recentes > 0 ? 2 : 0;

  const proximasHoras = preverProximasHoras(q);
  const sent = sentimento(resumo.principais.flatMap((g) => g.itens));

  // Chance de o assunto escalar (0 a 100): ritmo + aceleracao + confirmacao cruzada.
  const confirmacao = Math.max(0, ...resumo.principais.map((g) => g.confirmacoes));
  let chance = 0;
  chance += Math.min(40, velocidade * 15);
  chance += Math.min(30, aceleracao * 12);
  chance += Math.min(20, confirmacao * 5);
  chance += Math.min(10, ultimaHora * 2);
  chance = Math.round(Math.min(100, chance));

  const tendencia =
    velocidade >= 1.8 || aceleracao >= 1.8
      ? "esquentando"
      : velocidade <= 0.5 && aceleracao <= 0.7
        ? "esfriando"
        : "estavel";

  const leitura =
    tendencia === "esquentando"
      ? `O assunto esta esquentando: ${ultimaHora} publicacoes na ultima hora, acima do ritmo normal. Chance de escalar nas proximas horas: ${chance}%.`
      : tendencia === "esfriando"
        ? `O assunto esta esfriando: o ritmo caiu para ${ultimaHora} na ultima hora. Chance de voltar a escalar: ${chance}%.`
        : `Ritmo estavel: ${ultimaHora} publicacoes na ultima hora, perto da media do dia (${media24h.toFixed(1)}/hora). Chance de escalar: ${chance}%.`;

  return {
    tendencia,
    chanceDeEscalar: chance,
    ultimaHora,
    mediaPorHora: Number(media24h.toFixed(1)),
    proximasHoras,
    sentimento: sent,
    leitura,
  };
}
