import { SurvivorAssistantTeam } from "@/types/survivor/survivor.types";
import { getSuggestion } from "@/utils/survivor/survivorAssistant";

interface SuggestionBadgeProps {
  team: SurvivorAssistantTeam;
}

export const SuggestionBadge = ({ team }: SuggestionBadgeProps) => {
  if (!team.etiqueta) return null;

  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${getSuggestion(team).className}`}
    >
      {team.etiqueta}
    </span>
  );
};
