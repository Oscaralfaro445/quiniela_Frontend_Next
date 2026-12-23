import { SurvivorTeamWeek } from "@/types/survivor/survivor.types";
import {
  formatPercent,
  formatRival,
  getProbabilityColor,
} from "@/utils/survivor/survivorAssistant";

interface ProbabilityCellProps {
  week: SurvivorTeamWeek | undefined;
  showRival?: boolean;
  isCurrent?: boolean;
}

export const ProbabilityCell = ({
  week,
  showRival = false,
  isCurrent = false,
}: ProbabilityCellProps) => {
  const size = showRival ? "h-10 w-12" : "h-6 w-full";
  const current = isCurrent ? "outline-2 outline-blue-600" : "";

  if (!week || week.estado === "DESCANSO" || week.pGana === null) {
    const label = week?.estado === "JUEGA" ? "Sin probabilidad" : "Descanso";

    return (
      <span
        className={`flex items-center justify-center rounded bg-neutral-200 text-[10px] text-neutral-600 ${size} ${current}`}
        title={week ? `Semana ${week.semana}: ${label}` : label}
      >
        {showRival && week?.estado !== "JUEGA" ? "DESC" : "–"}
      </span>
    );
  }

  const best =
    showRival && week.bMejorFuturo ? "ring-2 ring-inset ring-neutral-800" : "";

  return (
    <span
      className={`flex flex-col items-center justify-center rounded leading-tight text-neutral-800 ${size} ${getProbabilityColor(week.pGana)} ${best} ${current}`}
      title={`Semana ${week.semana}: ${formatRival(week)} · ${formatPercent(week.pGana)}`}
    >
      {showRival && (
        <span className="text-[10px]">
          {week.bLocal ? "" : "@"}
          {week.teamCodeRival}
        </span>
      )}
      <span
        className={showRival ? "text-sm font-semibold" : "text-[10px] font-semibold"}
      >
        {Math.round(week.pGana * 100)}
      </span>
    </span>
  );
};
