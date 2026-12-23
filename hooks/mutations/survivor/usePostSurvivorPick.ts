import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postSurvivorPick } from "@/services/survivor/postSurvivorPick.service";
import { ApiError } from "@/types/api/ApiError";
import { ApiResponse } from "@/types/api/ApiResponse";
import {
  GetSurvivorAssistantResponse,
  PostSurvivorPickVariables,
} from "@/types/survivor/survivor.types";
import { useHandleRequestStatus } from "@/utils/showRequestStatus/showRequestStatus";

const AFFECTED_QUERIES = [
  "getSurvivorAssistant",
  "matches",
  "survivor",
  "survivorTeams",
  "survivorReport",
];

export const usePostSurvivorPick = () => {
  const { handleRequestStatus } = useHandleRequestStatus();
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<null>, ApiError, PostSurvivorPickVariables>({
    mutationKey: ["postSurvivorPick"],
    mutationFn: postSurvivorPick,
    onSuccess: (data, { idQuiniela, idParticipante, idEquipo }) => {
      if (data.estatus !== 1) return;

      // La elección se refleja de inmediato: así no queda un hueco entre el
      // guardado y la recarga en el que se pueda elegir otro equipo.
      queryClient.setQueryData<ApiResponse<GetSurvivorAssistantResponse>>(
        ["getSurvivorAssistant", idQuiniela, idParticipante],
        (previous) =>
          previous && {
            ...previous,
            data:
              previous.data?.map((assistant) => ({
                ...assistant,
                idEquipoSuv: idEquipo,
              })) ?? null,
          },
      );

      AFFECTED_QUERIES.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      );
    },
    onSettled: (data, error) => {
      const requestData = data || error?.response?.data;
      handleRequestStatus({
        estatus: requestData?.estatus,
        errorUs: requestData?.errorUs,
        errorNeg: requestData?.errorNeg,
        error: error?.message ?? "No se pudo registrar tu survivor.",
        mensajeExito: "Tu survivor de la semana quedó registrado",
      });
    },
  });
};
