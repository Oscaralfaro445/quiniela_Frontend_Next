import { useState } from "react";
import { Button } from "@/components/shared/button/Button";
import { Card } from "@/components/shared/card/Card";
import { SurvivorAssistantTeam } from "@/types/survivor/survivor.types";
import {
  formatPercent,
  formatRecord,
  getProbabilityColor,
  sortTeams,
  SurvivorSort,
} from "@/utils/survivor/survivorAssistant";
import { ProbabilityCell } from "./ProbabilityCell";
import { SuggestionBadge } from "./SuggestionBadge";

interface TeamsMatrixProps {
  teams: SurvivorAssistantTeam[];
  weeks: number[];
  currentWeek: number;
  selectedId: number | undefined;
  pickId: number | null;
  onSelect: (idEquipo: number) => void;
}

const SORT_OPTIONS: { key: SurvivorSort; title: string }[] = [
  { key: "recomendacion", title: "Recomendación" },
  { key: "hoy", title: "Prob. hoy" },
  { key: "futuro", title: "Mejor futuro" },
  { key: "nombre", title: "Nombre" },
];

const LEGEND_SAMPLES = [0.15, 0.35, 0.55, 0.75, 0.85];

export const TeamsMatrix = ({
  teams,
  weeks,
  currentWeek,
  selectedId,
  pickId,
  onSelect,
}: TeamsMatrixProps) => {
  const [sort, setSort] = useState<SurvivorSort>("recomendacion");
  const sortedTeams = sortTeams(teams, sort);
  const playing = sortedTeams.filter((team) => team.bJuegaHoy);
  const resting = sortedTeams.filter((team) => !team.bJuegaHoy);

  const renderRow = (team: SurvivorAssistantTeam) => {
    const isSelected = team.idEquipo === selectedId;

    return (
      <tr
        key={team.idEquipo}
        className="group cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
        tabIndex={0}
        aria-selected={isSelected}
        onClick={() => onSelect(team.idEquipo)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect(team.idEquipo);
          }
        }}
      >
        <th
          scope="row"
          className={`sticky left-0 z-10 px-2 py-1 border-b border-r border-gray-300 text-left font-normal ${isSelected ? "bg-blue-100 shadow-[inset_4px_0_0] shadow-blue-600" : "bg-white group-hover:bg-neutral-100"}`}
        >
          <p className="font-semibold text-neutral-700 whitespace-nowrap">
            {team.alias}
          </p>
          <p className="text-xs whitespace-nowrap">
            {team.teamCode} · {formatRecord(team)}
          </p>
          {team.idEquipo === pickId && (
            <p className="text-xs font-semibold text-blue-600">Tu elección</p>
          )}
        </th>
        <td className="px-2 border-b border-gray-300 text-center">
          {team.ranking ?? "–"}
        </td>
        {weeks.map((week) => (
          <td
            key={week}
            className={`p-1 border-b border-gray-300 ${week === currentWeek ? "bg-blue-100" : ""}`}
          >
            <div className="flex justify-center">
              <ProbabilityCell
                week={team.semanas.find((w) => w.semana === week)}
                showRival
              />
            </div>
          </td>
        ))}
        <td className="px-2 border-b border-gray-300 text-center whitespace-nowrap">
          {team.semanaMejor === null
            ? "–"
            : `S${team.semanaMejor} · ${formatPercent(team.pMejor)}`}
        </td>
        <td className="px-2 border-b border-gray-300 text-center">
          <SuggestionBadge team={team} />
        </td>
      </tr>
    );
  };

  return (
    <Card>
      <div className="grid min-w-0 gap-4">
        <div>
          <h2 className="text-lg text-blue-600 font-semibold">
            Todos tus equipos disponibles
          </h2>
          <p className="text-sm text-neutral-600">
            {playing.length} juegan esta semana · {resting.length} descansan.
            Selecciona un equipo para ver su calendario.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2 items-center"
          role="group"
          aria-label="Ordenar equipos"
        >
          <span className="text-sm text-neutral-600">Ordenar por</span>
          {SORT_OPTIONS.map(({ key, title }) => (
            <Button
              key={key}
              type="button"
              title={title}
              theme={sort === key ? "primary" : "normal"}
              onClick={() => setSort(key)}
            />
          ))}
        </div>

        <div className="relative min-w-0 overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-sm text-neutral-600">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="sticky left-0 z-10 px-2 py-2 bg-blue-600 text-left">
                  Equipo
                </th>
                <th className="px-2">#</th>
                {weeks.map((week) => (
                  <th
                    key={week}
                    className={`px-1 whitespace-nowrap ${week === currentWeek ? "bg-blue-800" : ""}`}
                  >
                    {week === currentWeek ? `Hoy S${week}` : `S${week}`}
                  </th>
                ))}
                <th className="px-2 whitespace-nowrap">Mejor futuro</th>
                <th className="px-2">Sugerencia</th>
              </tr>
            </thead>

            <tbody>
              {playing.map(renderRow)}

              {resting.length > 0 && (
                <tr>
                  <td
                    className="py-2 bg-neutral-100 font-semibold"
                    colSpan={weeks.length + 4}
                  >
                    <span className="sticky left-2 inline-block">
                      Descansan en la semana {currentWeek}
                    </span>
                  </td>
                </tr>
              )}

              {resting.map(renderRow)}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-2 items-center text-xs text-neutral-600">
          <span className="flex flex-wrap gap-1 items-center">
            % de ganar:
            {LEGEND_SAMPLES.map((sample) => (
              <span
                key={sample}
                className={`px-2 py-1 rounded font-semibold text-neutral-800 ${getProbabilityColor(sample)}`}
              >
                {Math.round(sample * 100)}
              </span>
            ))}
          </span>
          <span>Verde: favorito · Rojo: no es favorito</span>
          <span>@ = visitante</span>
          <span>DESC = descanso</span>
          <span className="flex gap-1 items-center">
            <span className="w-5 h-4 rounded bg-blue-100 border border-blue-600" />
            Semana actual
          </span>
          <span className="flex gap-1 items-center">
            <span className="w-5 h-4 rounded ring-2 ring-inset ring-neutral-800" />
            Mejor partido futuro
          </span>
        </div>
      </div>
    </Card>
  );
};
