import { useQuery } from "@tanstack/react-query";
import { useGetMe } from "@/hooks/queries/user/useGetMe";
import { getSurvivorAssistant } from "@/services/survivor/getSurvivorAssistant.service";
import { ApiError } from "@/types/api/ApiError";
import { ApiResponse } from "@/types/api/ApiResponse";
import { GetSurvivorAssistantResponse } from "@/types/survivor/survivor.types";

export const useGetSurvivorAssistant = () => {
  const { data } = useGetMe();
  const user = data?.data?.[0];

  return useQuery<ApiResponse<GetSurvivorAssistantResponse>, ApiError>({
    queryKey: ["getSurvivorAssistant", user?.idQuiniela, user?.idParticipante],
    queryFn: () => getSurvivorAssistant(user!.idQuiniela, user!.idParticipante),
    enabled: !!user,
  });
};
