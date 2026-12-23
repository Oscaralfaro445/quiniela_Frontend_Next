import { axiosInstance } from "@/api/axiosInstance";
import { ApiResponse } from "@/types/api/ApiResponse";
import { PostSurvivorPickVariables } from "@/types/survivor/survivor.types";

export const postSurvivorPick = async ({
  idQuiniela,
  idParticipante,
  idPeriodo,
  idEquipo,
}: PostSurvivorPickVariables): Promise<ApiResponse<null>> => {
  const payload = {
    idProceso: 2,
    model: "Q_SURVIVOR",
    data: {
      ID_QUINIELA: idQuiniela,
      ID_PARTICIPANTE: idParticipante,
      ID_PERIODO: idPeriodo,
      ID_EQUIPO_SUV: idEquipo,
      SITUACION: "P",
      SITUACION_R: "",
      B_PAGO: false,
      B_RESUCITA: false,
    },
  };

  const response = await axiosInstance.post<ApiResponse<null>>(
    "/Crud/Crea",
    payload,
  );

  return response.data;
};
