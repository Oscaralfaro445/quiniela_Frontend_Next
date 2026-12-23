import Link from "next/link";
import { Button } from "@/components/shared/button/Button";
import { PageHeader } from "@/components/shared/pageHeader/PageHeader";
import { SurvivorAssistant } from "@/components/survivor/assistant/SurvivorAssistant";
import { MainContainer } from "@/components/ui/containers/MainContainer";

export default function SurvivorAssistantPage() {
  return (
    <MainContainer>
      <div className="grid min-w-0 gap-4 content-start">
        <PageHeader
          title="Asistente de survivor"
          text="Descubre qué equipo te conviene usar esta semana y cuál guardar para después."
        />

        <SurvivorAssistant />

        <div className="flex w-full gap-4 justify-center">
          <Link href="/dashboard">
            <Button type="button" title="Volver al dashboard" theme="normal" />
          </Link>

          <Link href="/survivor">
            <Button type="button" title="Ver reporte" />
          </Link>
        </div>
      </div>
    </MainContainer>
  );
}
