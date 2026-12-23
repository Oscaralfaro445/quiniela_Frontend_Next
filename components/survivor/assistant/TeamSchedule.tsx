import { useState } from "react";
import { Button } from "@/components/shared/button/Button";
import { Card } from "@/components/shared/card/Card";
import { TeamLogo } from "@/components/shared/teamLogo/TeamLogo";
import {
  SurvivorAssistantTeam,
  SurvivorTeamWeek,
} from "@/types/survivor/survivor.types";
import {
  formatPercent,
  formatRecord,
  getProbabilityColor,
  getSuggestion,
} from "@/utils/survivor/survivorAssistant";
import { SuggestionBadge } from "./SuggestionBadge";

interface TeamScheduleProps {
  team: SurvivorAssistantTeam;
  currentWeek: number;
  pickId: number | null;
  pickName: string | null;
  isCaptureOpen: boolean;
  isSaving: boolean;
  onConfirm: (idEquipo: number) => void;
}

const ScheduleWeek = ({
  week,
  isCurrent,
}: {
  week: SurvivorTeamWeek;
  isCurrent: boolean;
}) => {
  const isPlaying = week.estado === "JUEGA";

  return (
    <li
      className={`grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-2 px-2 py-2 items-center text-sm ${isCurrent ? "rounded-lg bg-blue-100" : ""}`}
    >
      <span className="font-semibold text-neutral-600">S{week.semana}</span>

      <div className="grid gap-1">
        <p className={isPlaying ? "text-neutral-700" : "text-neutral-500"}>
          {isPlaying
            ? `${week.bLocal ? "vs" : "@"} ${week.nomRival}`
            : "Descanso"}
        </p>

        <p className="flex flex-wrap gap-x-2 text-xs text-neutral-600">
          {isPlaying && <span>{week.bLocal ? "Local" : "Visitante"}</span>}
          {isCurrent && (
            <strong className="text-blue-600">Semana actual</strong>
          )}
          {week.bMejorFuturo && (
            <strong className="text-green-700">★ Mejor partido restante</strong>
          )}
        </p>

        {week.pGana !== null && (
          <div className="h-1.5 overflow-hidden rounded bg-neutral-200">
            <div
              className={`h-full ${getProbabilityColor(week.pGana)}`}
              style={{ width: `${week.pGana * 100}%` }}
            />
          </div>
        )}
      </div>

      <div className="text-right">
        <p className="font-semibold text-neutral-700">
          {formatPercent(week.pGana)}
        </p>
        {week.pAjustada !== null && (
          <p className="text-xs text-neutral-600">
            ajust. {formatPercent(week.pAjustada)}
          </p>
        )}
      </div>
    </li>
  );
};

// Se monta con key={idEquipo}: cambiar de equipo descarta la confirmación
export const TeamSchedule = ({
  team,
  currentWeek,
  pickId,
  pickName,
  isCaptureOpen,
  isSaving,
  onConfirm,
}: TeamScheduleProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const { reason } = getSuggestion(team);

  const getBlockedReason = () => {
    if (pickId === team.idEquipo) {
      return `Es tu elección de la semana ${currentWeek}.`;
    }
    if (!team.bJuegaHoy) {
      return `Descansa en la semana ${currentWeek}, no puedes elegirlo.`;
    }
    if (pickId !== null) {
      return `Ya registraste a ${pickName} para la semana ${currentWeek}. La elección es definitiva.`;
    }
    if (!isCaptureOpen) {
      return "La captura de esta semana está cerrada.";
    }
    return null;
  };

  const blockedReason = getBlockedReason();

  const handleConfirm = () => {
    setIsConfirming(false);
    onConfirm(team.idEquipo);
  };

  return (
    <Card>
      <div className="grid min-w-0 gap-4">
        <div className="flex gap-4 items-center">
          <TeamLogo className="shrink-0" teamName={team.nomEquipo} />

          <div className="min-w-0">
            <p className="text-xs text-neutral-600">Calendario restante</p>
            <h2 className="text-lg text-blue-600 font-semibold">
              {team.nomEquipo}
            </h2>
            <p className="text-sm text-neutral-600">
              Récord {formatRecord(team)} · Elo {Math.round(team.elo)}
            </p>
          </div>
        </div>

        <div className="grid gap-2">
          <div>
            <SuggestionBadge team={team} />
          </div>
          {reason && <p className="text-sm text-neutral-600">{reason}</p>}
        </div>

        <ol className="grid">
          {team.semanas
            .filter((week) => week.semana >= currentWeek)
            .map((week) => (
              <ScheduleWeek
                key={week.semana}
                week={week}
                isCurrent={week.semana === currentWeek}
              />
            ))}
        </ol>

        {blockedReason && (
          <p className="p-2 rounded-lg bg-neutral-100 text-sm text-neutral-700">
            {blockedReason}
          </p>
        )}

        {!blockedReason && isConfirming && (
          <div className="grid gap-3 p-3 rounded-lg border border-blue-600">
            <p className="text-sm text-neutral-700">
              ¿Registrar a <strong>{team.nomEquipo}</strong> para la semana{" "}
              {currentWeek}? Ya no podrás usarlo después ni cambiar tu elección.
            </p>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                title="Confirmar"
                disabled={isSaving}
                onClick={handleConfirm}
              />
              <Button
                type="button"
                title="Cancelar"
                theme="normal"
                onClick={() => setIsConfirming(false)}
              />
            </div>
          </div>
        )}

        {!blockedReason && !isConfirming && (
          <Button
            type="button"
            title={
              isSaving ? "Guardando..." : `Elegir para la semana ${currentWeek}`
            }
            disabled={isSaving}
            onClick={() => setIsConfirming(true)}
          />
        )}
      </div>
    </Card>
  );
};
