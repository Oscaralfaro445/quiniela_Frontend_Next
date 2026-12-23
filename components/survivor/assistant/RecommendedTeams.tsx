import { Card } from "@/components/shared/card/Card";
import { TeamLogo } from "@/components/shared/teamLogo/TeamLogo";
import { SurvivorAssistantTeam } from "@/types/survivor/survivor.types";
import {
  formatPercent,
  formatRival,
  formatSpread,
  getSuggestion,
} from "@/utils/survivor/survivorAssistant";
import { ProbabilityCell } from "./ProbabilityCell";
import { SuggestionBadge } from "./SuggestionBadge";

interface RecommendedTeamsProps {
  teams: SurvivorAssistantTeam[];
  weeks: number[];
  currentWeek: number;
  selectedId: number | undefined;
  onSelect: (idEquipo: number) => void;
}

export const RecommendedTeams = ({
  teams,
  weeks,
  currentWeek,
  selectedId,
  onSelect,
}: RecommendedTeamsProps) => {
  return (
    <section className="grid min-w-0 gap-2">
      <div>
        <h2 className="text-lg text-blue-600 font-semibold">
          Recomendados para la semana {currentWeek}
        </h2>
        <p className="text-sm text-neutral-600">
          Consideran la probabilidad de hoy y si conviene guardar al equipo para
          un partido mejor.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {teams.map((team) => {
          const today = team.semanas.find(
            (week) => week.semana === currentWeek,
          );
          const { reason } = getSuggestion(team);
          const isSelected = team.idEquipo === selectedId;

          return (
            <button
              key={team.idEquipo}
              type="button"
              aria-pressed={isSelected}
              className={`grid min-w-0 rounded-lg text-left cursor-pointer hover:ring-2 hover:ring-blue-600 ${isSelected ? "ring-2 ring-blue-600" : ""}`}
              onClick={() => onSelect(team.idEquipo)}
            >
              <Card>
                <div className="grid min-w-0 h-full gap-3 content-start">
                  <div className="flex gap-2 items-center">
                    <span className="flex shrink-0 w-7 h-7 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                      {team.ranking ?? "–"}
                    </span>
                    <TeamLogo className="shrink-0" teamName={team.nomEquipo} />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-neutral-700">
                        {team.nomEquipo}
                      </p>
                      {today?.estado === "JUEGA" && (
                        <p className="text-xs text-neutral-600">
                          {formatRival(today)} ·{" "}
                          {today.bLocal ? "Local" : "Visitante"} · Spread{" "}
                          {formatSpread(today.margen)}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-xl font-semibold text-neutral-700">
                        {formatPercent(team.pGana)}
                      </p>
                      <p className="text-xs text-neutral-600">gana hoy</p>
                    </div>
                  </div>

                  <div>
                    <SuggestionBadge team={team} />
                  </div>

                  {reason && (
                    <p className="text-sm text-neutral-600">{reason}</p>
                  )}

                  <div className="flex gap-1">
                    {weeks.map((week) => (
                      <div key={week} className="flex-1 min-w-0 text-center">
                        <ProbabilityCell
                          week={team.semanas.find((w) => w.semana === week)}
                          isCurrent={week === currentWeek}
                        />
                        <span className="text-[10px] text-neutral-600">
                          S{week}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </button>
          );
        })}
      </div>
    </section>
  );
};
