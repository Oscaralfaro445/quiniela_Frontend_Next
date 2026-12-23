import {
  GetSurvivorAssistantResponse,
  SurvivorAssistantTeam,
  SurvivorTeamWeek,
} from "@/types/survivor/survivor.types";

export type SurvivorSort = "recomendacion" | "hoy" | "futuro" | "nombre";

export const formatPercent = (probability: number | null) =>
  probability === null ? "–" : `${(probability * 100).toFixed(1)}%`;

// El spread lleva el signo contrario al margen: favorito por 9.5 es −9.5
export const formatSpread = (margin: number | null) => {
  if (margin === null) return "–";
  if (margin === 0) return "0.0";
  return `${margin > 0 ? "−" : "+"}${Math.abs(margin).toFixed(1)}`;
};

export const formatRecord = (team: SurvivorAssistantTeam) =>
  `${team.numGanados}-${team.numPerdidos}-${team.numEmpatados}`;

export const formatRival = (week: SurvivorTeamWeek) =>
  `${week.bLocal ? "vs" : "@"} ${week.aliasRival ?? week.nomRival ?? ""}`;

const getDeadline = (fLimite: string, horaLimite: string) =>
  new Date(`${fLimite}T${horaLimite}`);

export const formatDeadline = (fLimite: string, horaLimite: string) => {
  const deadline = getDeadline(fLimite, horaLimite);
  if (Number.isNaN(deadline.getTime())) return `${fLimite} ${horaLimite}`;

  return deadline.toLocaleString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const isDeadlineExpired = (fLimite: string, horaLimite: string) =>
  new Date() > getDeadline(fLimite, horaLimite);

export const getProbabilityColor = (probability: number) => {
  if (probability >= 0.8) return "bg-green-400";
  if (probability >= 0.7) return "bg-green-300";
  if (probability >= 0.6) return "bg-green-200";
  if (probability >= 0.5) return "bg-green-100";
  if (probability >= 0.4) return "bg-red-100";
  if (probability >= 0.3) return "bg-red-200";
  if (probability >= 0.2) return "bg-red-300";
  return "bg-red-400";
};

// Orden descendente con los valores nulos al final
const compareDesc = (a: number | null, b: number | null) =>
  (b ?? -Infinity) === (a ?? -Infinity)
    ? 0
    : (b ?? -Infinity) - (a ?? -Infinity);

const getAdjustedBest = (team: SurvivorAssistantTeam) =>
  team.semanas.find((week) => week.bMejorFuturo)?.pAjustada ?? null;

const comparators: Record<
  SurvivorSort,
  (a: SurvivorAssistantTeam, b: SurvivorAssistantTeam) => number
> = {
  recomendacion: (a, b) => {
    const rankingA = a.ranking ?? Number.MAX_SAFE_INTEGER;
    const rankingB = b.ranking ?? Number.MAX_SAFE_INTEGER;
    return rankingA - rankingB;
  },
  hoy: (a, b) => compareDesc(a.pGana, b.pGana),
  futuro: (a, b) => compareDesc(getAdjustedBest(a), getAdjustedBest(b)),
  nombre: (a, b) => a.alias.localeCompare(b.alias, "es"),
};

export const sortTeams = (teams: SurvivorAssistantTeam[], sort: SurvivorSort) =>
  [...teams].sort(comparators[sort]);

export const getRecommendedTeams = (teams: SurvivorAssistantTeam[]) =>
  sortTeams(
    teams.filter((team) => team.bRecomendado),
    "recomendacion",
  );

export const getRemainingWeeks = (
  teams: SurvivorAssistantTeam[],
  currentWeek: number,
) =>
  [...new Set(teams.flatMap((team) => team.semanas.map((w) => w.semana)))]
    .filter((week) => week >= currentWeek)
    .sort((a, b) => a - b);

/*
 ** Nombre del equipo elegido. La respuesta solo trae su id, así que se busca
 ** entre los disponibles, los usados y los rivales del calendario.
 */
export const getPickName = ({
  idEquipoSuv,
  equipos,
  usados,
}: GetSurvivorAssistantResponse) =>
  equipos.find((team) => team.idEquipo === idEquipoSuv)?.nomEquipo ??
  usados.find((team) => team.idEquipo === idEquipoSuv)?.nomEquipo ??
  equipos
    .flatMap((team) => team.semanas)
    .find((week) => week.idRival === idEquipoSuv)?.nomRival ??
  `Equipo ${idEquipoSuv}`;

interface Suggestion {
  className: string;
  getReason: (team: SurvivorAssistantTeam) => string;
}

const describeBest = (team: SurvivorAssistantTeam) =>
  team.semanaMejor === null
    ? null
    : `en la semana ${team.semanaMejor}, contra ${team.aliasRivalMejor} (${formatPercent(team.pMejor)})`;

const SUGGESTIONS: Record<string, Suggestion> = {
  "USAR AHORA": {
    className: "bg-green-100 text-green-800",
    getReason: () =>
      "Es su partido más fácil de lo que resta de la temporada.",
  },
  GUARDAR: {
    className: "bg-yellow-100 text-yellow-800",
    getReason: (team) => {
      const best = describeBest(team);
      return best ? `Tiene un partido mejor ${best}.` : "";
    },
  },
  INDISTINTO: {
    className: "bg-blue-100 text-blue-800",
    getReason: (team) => {
      const best = describeBest(team);
      return best
        ? `Su mejor partido futuro, ${best}, apenas supera al de hoy.`
        : "";
    },
  },
  EVITAR: {
    className: "bg-red-100 text-red-800",
    getReason: (team) =>
      team.semanaMejor === null
        ? "No es favorito hoy y no le quedan partidos mejores."
        : `No es favorito hoy y su mejor partido futuro (${formatPercent(team.pMejor)}) tampoco es una buena opción.`,
  },
  DESCANSA: {
    className: "bg-neutral-200 text-neutral-700",
    getReason: (team) => {
      const best = describeBest(team);
      return best
        ? `Descansa esta semana. Su mejor partido restante es ${best}.`
        : "Descansa esta semana.";
    },
  },
};

// Una etiqueta desconocida se muestra tal cual, en gris y sin motivo
export const getSuggestion = (team: SurvivorAssistantTeam) => {
  const suggestion = SUGGESTIONS[team.etiqueta?.trim().toUpperCase()];

  return {
    className: suggestion?.className ?? "bg-neutral-200 text-neutral-700",
    reason: suggestion?.getReason(team) ?? "",
  };
};
