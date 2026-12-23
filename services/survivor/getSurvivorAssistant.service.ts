import { axiosInstance } from "@/api/axiosInstance";
import { ApiResponse } from "@/types/api/ApiResponse";
import { GetSurvivorAssistantResponse } from "@/types/survivor/survivor.types";

export const getSurvivorAssistant = async (
  idQuiniela: number,
  idParticipante: number,
): Promise<ApiResponse<GetSurvivorAssistantResponse>> => {
  const payload = {
    idProceso: 15,
    idProcedure: 16,
    parmRemp: { $1: idQuiniela, $2: idParticipante },
  };

  const response = await axiosInstance.post<
    ApiResponse<GetSurvivorAssistantResponse>
  >("/Query/Procedure", payload);

  return response.data;
};
