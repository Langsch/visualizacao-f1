// Cores fixas por equipe (construtor), compartilhadas pelas tres abas.
//
// A mesma equipe tem a mesma cor na Linha do tempo, no Ranking de dominio e
// na Temporada. As 8 primeiras entradas sao a paleta original da aba 01; as
// demais cobrem equipes que aparecem com frequencia nos rankings e nas
// temporadas, para que poucas caiam no cinza de "outras equipes".

export interface EquipeCor {
  nome: string;
  cor: string;
}

// Ordem = ordem da legenda. As 8 primeiras sao a paleta original da aba 01.
export const EQUIPES: EquipeCor[] = [
  // --- paleta base (Linha do tempo) ---
  { nome: "Ferrari", cor: "#d62728" },
  { nome: "McLaren", cor: "#ff7f0e" },
  { nome: "Mercedes", cor: "#12a4a0" },
  { nome: "Williams", cor: "#1f4e9c" },
  { nome: "Red Bull", cor: "#8c6bb1" },
  { nome: "Team Lotus", cor: "#2ca02c" },
  { nome: "Alfa Romeo", cor: "#8c564b" },
  { nome: "Benetton", cor: "#e377c2" },

  // --- equipes historicas que tambem aparecem nos rankings/temporadas ---
  { nome: "Maserati", cor: "#c49c94" },
  { nome: "Vanwall", cor: "#006d2c" },
  { nome: "Cooper", cor: "#17becf" },
  { nome: "BRM", cor: "#5254a3" },
  { nome: "Brabham", cor: "#6b8e23" },
  { nome: "Matra", cor: "#8c6d31" },
  { nome: "Tyrrell", cor: "#4292c6" },
  { nome: "March", cor: "#fdb462" },
  { nome: "Ligier", cor: "#9e6bb5" },
  { nome: "Wolf", cor: "#fb8072" },
  { nome: "Hesketh", cor: "#b3de69" },
  { nome: "Arrows", cor: "#bcbddc" },
  { nome: "Renault", cor: "#ffd92f" },
  { nome: "Jordan", cor: "#7fc97f" },
  { nome: "Stewart", cor: "#9ecae1" },
  { nome: "Prost", cor: "#c994c7" },

  // --- anos 2000/2010/2002
  { nome: "Toyota", cor: "#a6761d" },
  { nome: "Honda", cor: "#8dd3c7" },
  { nome: "Jaguar", cor: "#01665e" },
  { nome: "Sauber", cor: "#7f3c8d" },
  { nome: "BMW Sauber", cor: "#6baed6" },
  { nome: "Brawn", cor: "#7bdcb5" },
  { nome: "Toro Rosso", cor: "#5b5ea6" },
  { nome: "Force India", cor: "#2e8b57" },
  { nome: "Racing Point", cor: "#f7a1c4" },
  { nome: "Aston Martin", cor: "#00594f" },
  { nome: "Alpine F1 Team", cor: "#2a6fdb" },
  { nome: "Haas F1 Team", cor: "#c51b7d" },
  { nome: "Audi", cor: "#7a1f1f" },
  { nome: "Cadillac", cor: "#1a1a1a" },
];

// Nomes do dataset que sao a mesma equipe de uma entrada de EQUIPES.
const ALIASES: Record<string, string> = {
  Lotus: "Team Lotus",
  "Lotus F1": "Team Lotus",
  "Lotus Racing": "Team Lotus",
  AlphaTauri: "Toro Rosso",
  "RB F1 Team": "Toro Rosso",
  BAR: "Honda",
};

const COR_POR_EQUIPE = new Map(EQUIPES.map((e) => [e.nome, e.cor]));

// Paleta reduzida da Linha do tempo: so as 8 equipes originais (ate Benetton).
export const EQUIPES_TIMELINE = EQUIPES.slice(0, 8);
const NOMES_TIMELINE = new Set(EQUIPES_TIMELINE.map((e) => e.nome));

// Cinza de "outras equipes": equipes fora da paleta.
export const COR_OUTRAS = "#b8bbc0";

// Nome canonico de uma equipe, ou null se ela nao tem cor propria.
export function equipeCanonica(nome: string | null | undefined): string | null {
  if (!nome) return null;

  const comAlias = ALIASES[nome] ?? nome;
  if (COR_POR_EQUIPE.has(comAlias)) return comAlias;

  // Variantes com motor: "Cooper-Climax" -> "Cooper".
  const base = nome.split("-")[0].trim();
  const baseComAlias = ALIASES[base] ?? base;
  return COR_POR_EQUIPE.has(baseComAlias) ? baseComAlias : null;
}

// Cor da equipe; cinza quando ela nao esta na paleta.
export function corDaEquipe(nome: string | null | undefined): string {
  const canonica = equipeCanonica(nome);
  return canonica ? COR_POR_EQUIPE.get(canonica)! : COR_OUTRAS;
}

// Nome canonico apenas quando a equipe tem cor na paleta reduzida da Linha do tempo.
export function equipeCanonicaTimeline(nome: string | null | undefined): string | null {
  const canonica = equipeCanonica(nome);
  return canonica && NOMES_TIMELINE.has(canonica) ? canonica : null;
}

// Cor da equipe na paleta reduzida da Linha do tempo; cinza para as demais.
export function corDaEquipeTimeline(nome: string | null | undefined): string {
  const canonica = equipeCanonicaTimeline(nome);
  return canonica ? COR_POR_EQUIPE.get(canonica)! : COR_OUTRAS;
}
