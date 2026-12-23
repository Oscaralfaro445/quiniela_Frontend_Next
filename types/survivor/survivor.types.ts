export interface SurvivorUsedTeam {
  idPeriodo: number;
  idEquipo: number;
  nomEquipo: string;
  alias: string;
  teamCode: string;
  situacion: string; // "A" acertó, "X" falló
}

/*
 ** Semana del calendario de un equipo.
 ** En DESCANSO los campos del partido llegan en null.
 ** idPartido se repite entre semanas: no usarlo como key.
 */
export interface SurvivorTeamWeek {
  semana: number;
  estado: "JUEGA" | "DESCANSO";
  idPartido: number | null;
  fPartido: string | null;
  horaPartido: string | null;
  idRival: number | null;
  nomRival: string | null;
  aliasRival: string | null;
  teamCodeRival: string | null;
  bLocal: boolean | null;
  pGana: number | null; // 0 a 1
  pAjustada: number | null;
  margen: number | null; // positivo: el equipo es favorito
  fuente: "SPREAD" | "ELO" | null;
  bMejorFuturo: boolean;
}

export interface SurvivorAssistantTeam {
  idEquipo: number;
  nomEquipo: string;
  alias: string;
  teamName: string;
  teamCode: string;
  numGanados: number;
  numPerdidos: number;
  numEmpatados: number;
  elo: number;
  ranking: number | null;
  bRecomendado: boolean;
  bJuegaHoy: boolean;
  pGana: number | null;
  score: number | null;
  etiqueta: string;
  semanaMejor: number | null;
  idRivalMejor: number | null;
  nomRivalMejor: string | null;
  aliasRivalMejor: string | null;
  pMejor: number | null; // probabilidad real, no la ajustada
  semanas: SurvivorTeamWeek[];
}

export interface GetSurvivorAssistantResponse {
  idQuiniela: number;
  idParticipante: number;
  nomParticipante: string;
  bSurvivor: boolean;
  idPeriodo: number;
  titPeriodo: string;
  fLimite: string;
  horaLimite: string;
  bCapturaAbierta: boolean;
  idEquipoSuv: number | null;
  fCalculo: string;
  usados: SurvivorUsedTeam[];
  equipos: SurvivorAssistantTeam[];
}

export interface PostSurvivorPickVariables {
  idQuiniela: number;
  idParticipante: number;
  idPeriodo: string;
  idEquipo: number;
}
