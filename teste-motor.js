// Teste dos motores de cruzamento e previsibilidade (node teste-motor.js).
import { resumir } from "./src/cruzamento.js";
import { prever } from "./src/previsibilidade.js";

const agora = new Date();
const min = (m) => new Date(agora - m * 60_000);
const itens = [
  { titulo: "Chuva forte causa alagamento no Centro de Esmeraldas", url: "#", fonte: "portal1.com.br", publicadoEm: min(20) },
  { titulo: "Alagamento no Centro de Esmeraldas após chuva forte", url: "#", fonte: "jornal2.com", publicadoEm: min(35) },
  { titulo: "Esmeraldas: chuva forte alaga ruas do Centro", url: "#", fonte: "radio3.fm", publicadoEm: min(50) },
  { titulo: "Prefeitura de Esmeraldas inaugura nova praça no bairro Novo Retiro", url: "#", fonte: "portal1.com.br", publicadoEm: min(300) },
  { titulo: "Acidente na BR-040 deixa feridos perto de Esmeraldas", url: "#", fonte: "jornal2.com", publicadoEm: min(90) },
];

const resumo = resumir("Esmeraldas MG", itens, agora);
console.log("Total:", resumo.total, "| Última hora:", resumo.ultimaHora, "| Distintas:", resumo.noticiasDistintas);
console.log("Principal:", resumo.principais[0].titulo, "| confirmações:", resumo.principais[0].confirmacoes);
const previsao = prever(resumo);
console.log("Tendência:", previsao.tendencia, "| Chance de escalar:", previsao.chanceDeEscalar + "%");
console.log(previsao.leitura);

if (resumo.principais[0].confirmacoes !== 3) throw new Error("cruzamento falhou: esperado 3 fontes na mesma notícia");
if (resumo.ultimaHora !== 3) throw new Error("contagem da última hora falhou");
console.log("OK: motores funcionando");
