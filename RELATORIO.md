# Relatório — Eras de domínio na F1

**Grupo:** Antonio Romano Ferreira, Rafael Langsch, Karine Vitória.

## 1. Introdução

O sistema mostra **quem dominou a Fórmula 1, em que época e por quanto**, de 1950 a 2026.
A motivação foi o título de Kimi Antonelli em 2026: foi domínio ou disputa? E como se compara
com as grandes eras do passado?

**Público:** fãs que começaram a acompanhar a F1 recentemente e não têm referência histórica.

**Perguntas:**

1. Quais equipes e pilotos dominaram cada época, e por quanto tempo? → aba **Linha do tempo**
2. Dentro de um período, quem foi mais dominante? → aba **Ranking de domínio**
3. Como o campeonato de uma temporada evoluiu, corrida a corrida? → aba **Temporada**

## 2. Dados e tarefas

**Fonte:** [Formula 1 Race Data](https://www.kaggle.com/datasets/jtrotman/formula-1-race-data)
(Kaggle, CC0), baseado na Ergast/Jolpica, com resultados até o GP do Brasil de 2026.
Os CSVs ficam em `public/data/`. Usamos principalmente `races`, `results`, `drivers`,
`constructors`, `driver_standings` e `constructor_standings`.

**Atributos:** ano e rodada (ordinais), piloto e equipe (categóricos), posição final
(ordinal) e pontos acumulados (quantitativo).

**Preparação:** o sistema de pontos mudou várias vezes ao longo da história (uma vitória já
valeu de 8 a 25 pontos). Por isso:

- entre temporadas, comparamos por **% de vitórias**, **% de pódios** e **posição média**,
  calculados sobre as corridas que cada piloto disputou;
- pontos só são usados **dentro de uma temporada** (aba Temporada);
- construtores contam uma vez por GP, com o melhor resultado entre seus pilotos.

**Limitações:**

- a temporada 2026 está incompleta (20 de 23 corridas);
- construtores só têm classificação a partir de 1958;
- o ranking não exige um número mínimo de corridas, então em períodos longos um piloto com
  poucas corridas pode aparecer no topo (ex.: Lee Wallard, 2 corridas e 50% de vitórias);
- a Indy 500 (1950–1960) conta como corrida do campeonato, como no dataset.

**Tarefas:**

- T1: identificar o líder de cada temporada e as eras de domínio;
- T2: selecionar um período ou ano para analisar;
- T3: comparar pilotos e equipes dentro de um período;
- T4: acompanhar a evolução do campeonato em uma temporada.

## 3. Interface e decisões de design

A página tem um cabeçalho, três abas e um rodapé com a fonte e as limitações dos dados.
Cada aba começa com a pergunta que responde.

**Aba 01 — Linha do tempo.** Duas faixas de barras (equipe líder e piloto líder), uma barra
por ano. A **altura** é a % de corridas vencidas pelo líder e a **cor** é a equipe. Escolhemos
barras porque comprimento numa base comum é um canal preciso para comparar magnitudes. Anos
seguidos com a mesma cor formam visualmente uma "era", e sequências de 3 anos ou mais ganham
um rótulo (ex.: "Mercedes · 7 anos").

- *Brush:* seleciona um período, enviado ao Ranking.
- *Clique numa barra:* seleciona um ano, enviado à Temporada.
- *Hover:* tooltip com líder, vice e % de vitórias.

**Aba 02 — Ranking.** Barras horizontais com os 10 melhores do período na métrica escolhida.
Barras horizontais acomodam nomes longos e a ordenação já responde quem foi mais dominante.
Há alternadores de Pilotos/Construtores e de métrica, e um tooltip com todos os números.

**Aba 03 — Temporada.** Gráfico de linhas com os **pontos acumulados** rodada a rodada. A
inclinação mostra o ritmo de cada piloto e a distância entre as linhas mostra se o
campeonato foi apertado. Há seletor de ano, alternadores Pilotos/Construtores e Top 8/Todos
(o Top 8 evita o excesso de linhas), e um hover que mostra a classificação naquela rodada.

**Cores.** A mesma equipe tem a mesma cor nas três abas (Ferrari vermelha, Mercedes
verde-água etc.). Equipes menos relevantes ficam em cinza para não poluir o gráfico.

**Coordenação.** O período e o ano escolhidos ficam salvos ao trocar de aba. O fluxo segue a
ideia de "visão geral primeiro, depois filtro e detalhes": Linha do tempo → Ranking ou
Temporada → tooltips.

**Trade-offs.** A Linha do tempo mostra só o líder de cada ano, então a disputa com o vice
aparece apenas no tooltip. Na Temporada, preferimos pontos a posições porque a distância em
pontos é o que mostra se houve domínio.

## 4. Implementação

Vite + TypeScript, D3.js para os gráficos e DuckDB-Wasm para os dados, tudo no navegador.

- `src/data/load.ts`: carrega os CSVs como tabelas no DuckDB.
- `src/state.ts`: guarda o período e o ano compartilhados entre as abas.
- `src/utils/teamColors.ts`: paleta de cores por equipe.
- `src/views/`: uma pasta por aba, cada uma com sua consulta SQL, gráfico e interações.

Toda a agregação é feita em SQL no DuckDB (contagem de vitórias e pódios, médias, líder de
cada ano com `ROW_NUMBER()`), e o D3 só desenha o resultado. Quando o usuário move o brush,
o período vai para o `state.ts` e o Ranking refaz a consulta com `WHERE year BETWEEN ...`.

**Para executar:** `npm install` e `npm run dev`, depois abrir `http://localhost:5173`.

## 5. Exemplos de uso

### 5.1 O título de Antonelli em 2026 foi domínio?

Na Linha do tempo, o tooltip de 2026 mostra Antonelli com **9 vitórias em 20 corridas
(45%)**, contra 3 de cada um dos três seguintes. Ao clicar na barra e abrir a aba Temporada,
dá para ver a vantagem crescendo ao longo das rodadas: depois de 20 corridas, Antonelli
soma **390 pontos**, contra 279 de Verstappen, o segundo colocado.

![Temporada 2026](docs/img/ex1-temporada-2026.png)

**Resposta:** foi domínio claro, mas abaixo do nível das grandes eras, que passam de 50%.

### 5.2 A era Mercedes (2014–2020)

Na Linha do tempo aparece o rótulo "Mercedes · 7 anos". Selecionando 2014–2020 com o brush e
abrindo o Ranking, Hamilton tem **53,3%** de vitórias e Rosberg **33,9%**. O terceiro,
Vettel, tem só **10,1%**.

![Ranking 2014–2020](docs/img/ex2-ranking.png)

**Resposta:** a Mercedes dominou e quase não teve concorrência de fora da equipe.

## 6. Discussão final

O sistema responde às três perguntas: a Linha do tempo mostra as eras, o Ranking compara os
pilotos de um período e a Temporada mostra a evolução de um ano.

**Limitações:** falta um mínimo de corridas no ranking, os gráficos não se ajustam ao
redimensionar a janela e o sistema não foi testado com usuários.

**Melhorias:** mínimo de corridas configurável no ranking e um guia curto de primeiro uso.

**Aprendizados:** a escolha da métrica foi a decisão mais importante, porque comparar eras
por pontos daria resultados enganosos. Também vimos que usar a mesma paleta de cores em
todas as abas foi o que fez o sistema parecer uma análise única.

## Referências

- Formula 1 Race Data — https://www.kaggle.com/datasets/jtrotman/formula-1-race-data
- MUNZNER, Tamara. *Visualization Analysis and Design*. CRC Press, 2014.
- D3.js — https://d3js.org · DuckDB-Wasm — https://duckdb.org/docs/api/wasm/overview
