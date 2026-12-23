import { Card } from "@/components/shared/card/Card";
import { Icon } from "@/components/shared/icon/Icon";
import {
  GetSurvivorAssistantResponse,
  SurvivorUsedTeam,
} from "@/types/survivor/survivor.types";
import { formatDeadline } from "@/utils/survivor/survivorAssistant";

interface AssistantStatusCardProps {
  assistant: GetSurvivorAssistantResponse;
  pickName: string | null;
}

const getResult = (situacion: string) => {
  if (situacion === "A") {
    return { text: "Acertó", className: "bg-green-100 text-green-800" };
  }
  if (situacion === "X") {
    return { text: "Falló", className: "bg-red-100 text-red-800" };
  }
  return { text: "", className: "bg-neutral-200 text-neutral-700" };
};

const UsedTeam = ({ team }: { team: SurvivorUsedTeam }) => {
  const result = getResult(team.situacion);

  return (
    <li
      className={`px-2 py-1 rounded-full text-xs ${result.className}`}
      title={team.nomEquipo}
    >
      S{team.idPeriodo} <strong>{team.alias}</strong>
      {result.text && ` · ${result.text}`}
    </li>
  );
};

export const AssistantStatusCard = ({
  assistant,
  pickName,
}: AssistantStatusCardProps) => {
  const usedTeams = assistant.usados
    .filter((team) => team.idPeriodo < assistant.idPeriodo)
    .sort((a, b) => a.idPeriodo - b.idPeriodo);

  return (
    <Card>
      <div className="grid min-w-0 gap-4">
        <div className="grid md:flex gap-2 md:justify-between">
          <div>
            <p className="text-lg text-blue-600 font-semibold">
              {assistant.titPeriodo}
            </p>
            <p className="text-sm text-neutral-600">
              Cierre:{" "}
              <strong>
                {formatDeadline(assistant.fLimite, assistant.horaLimite)}
              </strong>
            </p>
          </div>

          {pickName ? (
            <p className="text-neutral-700">
              Tu elección de la semana:{" "}
              <strong className="text-blue-600">{pickName}</strong>
            </p>
          ) : (
            assistant.bSurvivor && (
              <p className="text-neutral-700">
                Aún no eliges equipo para esta semana
              </p>
            )
          )}
        </div>

        <div className="grid gap-2">
          <p className="text-sm font-semibold text-neutral-700">
            Equipos usados
          </p>

          {usedTeams.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {usedTeams.map((team) => (
                <UsedTeam
                  key={`${team.idPeriodo}-${team.idEquipo}`}
                  team={team}
                />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-neutral-600">
              Todavía no has usado ningún equipo.
            </p>
          )}
        </div>

        {assistant.bSurvivor && !assistant.bCapturaAbierta && !pickName && (
          <p className="flex gap-2 items-center p-2 rounded-lg bg-yellow-100 text-sm text-yellow-800">
            <Icon name="lock" size={16} />
            La captura de esta semana está cerrada. Puedes consultar el
            análisis, pero no elegir equipo.
          </p>
        )}
      </div>
    </Card>
  );
};
