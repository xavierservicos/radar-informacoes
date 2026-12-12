# Radar de Informações 📡

Aplicativo mobile (PWA, instala no celular) que varre a internet ao vivo
sobre qualquer termo, cruza as informações entre as fontes e resume o que
saiu hoje — com módulo de previsibilidade.

## O que ele mostra

- Quantas publicações saíram **na última hora** e nas últimas 24 horas
- Gráfico de publicações por hora
- As notícias do dia agrupadas: a mesma notícia publicada por várias fontes
  vira um item só, com o selo de quantas fontes confirmam
- A fonte de cada informação, com link para a matéria original
- **Previsibilidade**: o assunto está esquentando, estável ou esfriando,
  chance de escalar (%), previsão das próximas 3 horas e sentimento das
  manchetes
- Atalhos de busca direta no Facebook, Instagram, Google, YouTube e X

## Fontes ao vivo

- **GDELT** — notícias do mundo inteiro, atualiza a cada 15 minutos
- **Google Notícias** — RSS em português do Brasil
- **Reddit** — o que as pessoas estão comentando
- Facebook e Instagram não liberam busca aberta para aplicativos; o Radar
  abre a busca direto neles com um toque.

## Motores

- `src/cruzamento.js` — motor de cruzamento de dados: remove duplicados,
  agrupa a mesma notícia entre fontes diferentes (confirmação cruzada),
  conta por hora e monta o resumo do dia.
- `src/previsibilidade.js` — motor de previsibilidade: velocidade e
  aceleração das publicações, suavização exponencial para as próximas
  horas, sentimento das manchetes e chance de o assunto escalar.
- `src/fontes.js` — busca em todas as fontes ao mesmo tempo.

Teste dos motores: `node teste-motor.js`

## Como usar

Abra a página do GitHub Pages no celular e toque em "Adicionar à tela
inicial" para instalar como aplicativo.
