"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/shared/button/Button";
import { Card } from "@/components/shared/card/Card";
import { Loader } from "@/components/shared/loader/Loader";
import { useAlert } from "@/context/alert/AlertContext";
import { usePostSurvivorPick } from "@/hooks/mutations/survivor/usePostSurvivorPick";
import { useGetSurvivorAssistant } from "@/hooks/queries/survivor/useGetSurvivorAssistant";
import { useGetMe } from "@/hooks/queries/user/useGetMe";
import { AlertState } from "@/types/alert/alert";
import {
  getPickName,
  getRecommendedTeams,
  getRemainingWeeks,
  isDeadlineExpired,
} from "@/utils/survivor/survivorAssistant";
import { AssistantStatusCard } from "./AssistantStatusCard";
import { RecommendedTeams } from "./RecommendedTeams";
import { TeamSchedule } from "./TeamSchedule";
import { TeamsMatrix } from "./TeamsMatrix";

// Por debajo de xl el calendario queda debajo de la matriz
const STACKED_LAYOUT = "(max-width: 1279px)";

export const SurvivorAssistant = () => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const scheduleRef = useRef<HTMLDivElement>(null);
  // isPending se actualiza al renderizar: el ref cubre dos clics inmediatos
  const isSubmittingRef = useRef(false);
  const { data: userData, isPending: isUserPending } = useGetMe();
  const { data, isPending, error } = useGetSurvivorAssistant();
  const survivorPick = usePostSurvivorPick();
  const { showAlert } = useAlert();

  const user = userData?.data?.[0];
  const assistant = data?.estatus === 1 ? data.data?.[0] : undefined;

  // Sin usuario la consulta queda deshabilitada y nunca deja de estar pendiente
  if (isUserPending || (user && isPending)) return <Loader />;

  if (!user || !assistant) {
    const detail = data?.errorUs || error?.response?.data?.errorUs;

    return (
      <Card>
        <p className="text-center text-red-500" role="alert">
          {detail ||
            "No pudimos cargar el asistente de survivor. Inténtalo más tarde."}
        </p>
      </Card>
    );
  }

  const { equipos, idPeriodo } = assistant;
  // Sin elección puede llegar null o 0
  const pickId = assistant.idEquipoSuv || null;
  const pickName = pickId === null ? null : getPickName(assistant);

  if (!assistant.bSurvivor) {
    return (
      <>
        <AssistantStatusCard assistant={assistant} pickName={pickName} />

        <Card>
          <div className="grid gap-4 justify-items-center text-center">
            <p className="text-lg font-semibold text-neutral-700">
              No tienes un survivor activo
            </p>
            <p className="text-sm text-neutral-600">
              Revisa si puedes activarlo para volver a ver las recomendaciones.
            </p>
            <Link href="/captures/survivorActivation">
              <Button type="button" title="Activar survivor" />
            </Link>
          </div>
        </Card>
      </>
    );
  }

  if (equipos.length === 0) {
    return (
      <>
        <AssistantStatusCard assistant={assistant} pickName={pickName} />

        <Card>
          <p className="text-center text-neutral-600">
            No tienes equipos disponibles para analizar.
          </p>
        </Card>
      </>
    );
  }

  const recommended = getRecommendedTeams(equipos);
  const weeks = getRemainingWeeks(equipos, idPeriodo);
  const selectedTeam =
    equipos.find((team) => team.idEquipo === selectedId) ?? recommended[0];

  const handleSelect = (idEquipo: number) => {
    setSelectedId(idEquipo);

    if (window.matchMedia(STACKED_LAYOUT).matches) {
      scheduleRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleConfirm = (idEquipo: number) => {
    if (isSubmittingRef.current) return;

    if (isDeadlineExpired(assistant.fLimite, assistant.horaLimite)) {
      showAlert(
        AlertState.ERROR,
        "Fecha límite alcanzada",
        "El tiempo para elegir tu survivor ha expirado.",
      );
      return;
    }

    // La semana que se guarda viene de la sesión y la mostrada del asistente
    if (Number(user.idPeriodo) !== idPeriodo) {
      showAlert(
        AlertState.WARNING,
        "La semana cambió",
        "Recarga la página para elegir tu survivor de la semana actual.",
      );
      return;
    }

    isSubmittingRef.current = true;
    survivorPick.mutate(
      {
        idQuiniela: user.idQuiniela,
        idParticipante: user.idParticipante,
        idPeriodo: user.idPeriodo,
        idEquipo,
      },
      {
        onSettled: () => {
          isSubmittingRef.current = false;
        },
      },
    );
  };

  return (
    <>
      <AssistantStatusCard assistant={assistant} pickName={pickName} />

      {recommended.length > 0 && (
        <RecommendedTeams
          teams={recommended}
          weeks={weeks}
          currentWeek={idPeriodo}
          selectedId={selectedTeam?.idEquipo}
          onSelect={handleSelect}
        />
      )}

      <div className="grid min-w-0 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
        <TeamsMatrix
          teams={equipos}
          weeks={weeks}
          currentWeek={idPeriodo}
          selectedId={selectedTeam?.idEquipo}
          pickId={pickId}
          onSelect={handleSelect}
        />

        <div ref={scheduleRef} className="min-w-0 scroll-mt-20 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto">
          {selectedTeam ? (
            <TeamSchedule
              key={selectedTeam.idEquipo}
              team={selectedTeam}
              currentWeek={idPeriodo}
              pickId={pickId}
              pickName={pickName}
              isCaptureOpen={assistant.bCapturaAbierta}
              isSaving={survivorPick.isPending}
              onConfirm={handleConfirm}
            />
          ) : (
            <Card>
              <p className="text-center text-neutral-600">
                Selecciona un equipo para ver su calendario.
              </p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
};
