# Asistente de survivor

## Objetivo

Ayudar al participante a elegir su equipo de survivor de la semana. La pantalla muestra qué equipos le quedan, cuál conviene usar ahora y cuál conviene guardar para un partido futuro más fácil, y permite registrar la elección ahí mismo.

Referencia visual: `C:\Users\rot09\Downloads\survivor_prototipo_frontend.html` (fuera del repo). Es solo una maqueta: no se conecta a la API y sus datos, participantes y fórmulas son de ejemplo. Define contenido y distribución, no colores ni tipografía.

## Historias de usuario

- **HU-1**: Como participante, quiero ver los equipos que ya usé, mi elección actual y la fecha de cierre para conocer mi situación.
- **HU-2**: Como participante, quiero ver tres equipos recomendados y el motivo para decidir rápido.
- **HU-3**: Como participante, quiero comparar todos mis equipos disponibles por semana para planear el resto de la temporada.
- **HU-4**: Como participante, quiero ver el calendario restante de un equipo para saber si conviene guardarlo.
- **HU-5**: Como participante, quiero registrar mi survivor desde el asistente para no depender del envío de la quiniela.

## Criterios de aceptación

### Acceso y estado

- [ ] **CA-1** (HU-1): Dado un participante con sesión, cuando pulsa el botón del asistente en "Acciones Rápidas" del dashboard, entonces abre `/survivor/assistant`.
- [ ] **CA-2** (HU-1): Dado un usuario sin sesión, cuando abre `/survivor/assistant`, entonces se le redirige a `/login`.
- [ ] **CA-3** (HU-1): Cuando abre la pantalla, entonces ve solo sus propios datos, sin selector de participante, con la semana actual y la fecha y hora de cierre.
- [ ] **CA-4** (HU-1): Dado que usó equipos en semanas anteriores, entonces ve cada uno con su semana y si acertó o falló. Si no ha usado ninguno, ve un texto que lo indica.
- [ ] **CA-5** (HU-1): Dado que `idEquipoSuv` trae un equipo, entonces ve su nombre como elección de la semana. Si no, ve que aún no elige.

### Recomendados

- [ ] **CA-6** (HU-2): Dado que hay equipos con `bRecomendado`, entonces ve una tarjeta por cada uno, en orden de `ranking`, con posición, logo, equipo, rival, local o visitante, spread, probabilidad de ganar, sugerencia, motivo y una tira con las semanas restantes. El frontend no decide cuáles se recomiendan.
- [ ] **CA-7** (HU-2): Cuando selecciona una tarjeta, entonces se marca como seleccionada y el calendario muestra ese equipo.

### Matriz

- [ ] **CA-8** (HU-3): Entonces ve una fila por equipo disponible y una columna por semana, desde la actual hasta la última. Cada celda muestra rival, `@` si es visitante y probabilidad, o el descanso. Los equipos ya usados no aparecen.
- [ ] **CA-9** (HU-3): Entonces la semana actual y el mejor partido futuro de cada equipo se distinguen visualmente, y hay una leyenda que explica colores y símbolos.
- [ ] **CA-10** (HU-3): Cuando ordena por recomendación, probabilidad de hoy, mejor futuro o nombre, entonces las filas cambian de orden sin recargar la página.
- [ ] **CA-11** (HU-3): Dado el orden por mejor futuro, entonces las filas se ordenan por la `pAjustada` de la semana con `bMejorFuturo`, y la columna muestra la probabilidad real (`pMejor`). Los equipos sin partido futuro van al final.
- [ ] **CA-12** (HU-3): Dado que hay equipos en descanso esta semana, entonces aparecen al final, en un grupo aparte.
- [ ] **CA-13** (HU-3): Cuando selecciona una fila con clic, Enter o Espacio, entonces el calendario muestra ese equipo.

### Calendario del equipo

- [ ] **CA-14** (HU-4): Dado un equipo seleccionado, entonces ve sus semanas restantes con rival, local o visitante, probabilidad real y ajustada, descansos y una marca en la semana actual y en su mejor partido restante.
- [ ] **CA-15** (HU-4): Cuando abre la pantalla y hay recomendados, entonces el primero aparece seleccionado.

### Registro

- [ ] **CA-16** (HU-5): Dado un equipo que juega esta semana, cuando pulsa elegir, entonces se pide confirmar y se avisa que no podrá usarlo después. Si cancela, no se envía ninguna petición.
- [ ] **CA-17** (HU-5): Cuando confirma y el backend responde `estatus` 1, entonces ve una alerta de éxito y su elección actualizada sin recargar.
- [ ] **CA-18** (HU-5): Cuando el backend responde `estatus` 2 o 3, entonces ve la alerta o el modal de errores y el equipo no aparece como elegido.
- [ ] **CA-19** (HU-5): Mientras se guarda, el botón está deshabilitado y no se puede enviar dos veces.
- [ ] **CA-20** (HU-5): Dado que ya registró su survivor de la semana, entonces no puede elegir otro desde el asistente.
- [ ] **CA-21** (HU-5): Dado un equipo que descansa, entonces no puede elegirlo y ve el motivo.
- [ ] **CA-22** (HU-5): Dado `bCapturaAbierta: false` y sin elección registrada, entonces ve todo el análisis, pero no puede elegir y ve un aviso de que la captura está cerrada. Al confirmar se comprueba además `fLimite` y `horaLimite`, por si el plazo vence con la pantalla abierta.

### Estados y diseño

- [ ] **CA-23** (HU-1): Dado `bSurvivor: false` en la respuesta del asistente, entonces ve un mensaje con un enlace a `/captures/survivorActivation` y no ve recomendados, matriz ni calendario. Un fallo en `usados` no basta para considerarlo eliminado.
- [ ] **CA-24** (HU-2, HU-3): Mientras cargan los datos ve un indicador de carga. Si la consulta falla, ve un mensaje de error. Si no hay equipos disponibles, ve un mensaje de vacío.
- [ ] **CA-25** (HU-3): En un ancho de 375 px, las secciones se apilan, solo la matriz se desplaza horizontalmente con la columna de equipo fija, y al seleccionar un equipo la página se desplaza a su calendario.
- [ ] **CA-26**: La pantalla usa los componentes y la paleta actuales de la web, sin modo oscuro ni fuentes nuevas.
- [ ] **CA-27**: `npm run typecheck && npm run lint` termina sin errores.

## Contrato de API

### Consultar asistente (nuevo en frontend, listo en backend)

Una sola petición alimenta las cuatro secciones.

- **Endpoint**: `POST /Query/Procedure`
- **IDs**: `idProceso: 15`, `idProcedure: 16`
- **Parámetros**: `$1` = `idQuiniela`, `$2` = `idParticipante`, ambos de `useGetMe` (orden por confirmar, PA-1). No recibe la semana: la determina el backend.
- **Respuesta**: un registro en `data[0]`.
- **Errores**: con `estatus` 2 o 3, o si falla la petición, se muestra el mensaje de error de CA-24.

Los tipos se dedujeron de un ejemplo. Lo marcado con `?` no se observó en él.

```typescript
interface GetSurvivorAssistantResponse {
  idQuiniela: number;
  idParticipante: number;
  nomParticipante: string;
  bSurvivor: boolean;
  idPeriodo: number; // semana actual; en useGetMe es string
  titPeriodo: string; // "SEMANA 10 NFL"
  fLimite: string; // "2026-11-30"
  horaLimite: string; // "14:00:00"
  bCapturaAbierta: boolean;
  idEquipoSuv: number | null; // elección de la semana; null? sin elección
  fCalculo: string;
  usados: SurvivorUsedTeam[];
  equipos: SurvivorAssistantTeam[];
}

interface SurvivorUsedTeam {
  idPeriodo: number;
  idEquipo: number;
  nomEquipo: string;
  alias: string;
  teamCode: string;
  situacion: string; // "A" acertó, "X" falló
}

interface SurvivorAssistantTeam {
  idEquipo: number;
  nomEquipo: string;
  alias: string;
  teamName: string;
  teamCode: string;
  numGanados: number;
  numPerdidos: number;
  numEmpatados: number;
  elo: number;
  ranking: number | null; // null? si descansa
  bRecomendado: boolean;
  bJuegaHoy: boolean;
  pGana: number | null; // 0 a 1; null? si descansa
  score: number | null; // null? si descansa
  etiqueta: string; // "USAR AHORA"; faltan los demás valores
  semanaMejor: number | null; // null? si no hay partido futuro
  idRivalMejor: number | null;
  nomRivalMejor: string | null;
  aliasRivalMejor: string | null;
  pMejor: number | null; // probabilidad real, no la ajustada
  semanas: SurvivorTeamWeek[]; // de la actual a la 18, incluidos los descansos
}

interface SurvivorTeamWeek {
  semana: number;
  estado: "JUEGA" | "DESCANSO"; // en DESCANSO, los campos del partido son null
  idPartido: number | null; // se repite entre semanas: no usar como key
  fPartido: string | null;
  horaPartido: string | null;
  idRival: number | null;
  nomRival: string | null;
  aliasRival: string | null;
  teamCodeRival: string | null;
  bLocal: boolean | null;
  pGana: number | null;
  pAjustada: number | null;
  margen: number | null; // positivo: el equipo es favorito
  fuente: "SPREAD" | "ELO" | null;
  bMejorFuturo: boolean;
}
```

**Qué calcula cada lado**

- **Backend**: recomendados, posición, puntaje, sugerencia, probabilidad ajustada y mejor partido futuro. No se replican las fórmulas del prototipo.
- **Frontend**: orden de la matriz, formatos y colores. El spread se muestra con el signo contrario a `margen`: 9.5 se muestra como −9.5.
- **Motivo**: la respuesta no lo incluye. El frontend lo redacta con `etiqueta`, `semanaMejor`, `aliasRivalMejor` y `pMejor`, tomando como base los textos del prototipo. Ante una etiqueta desconocida, muestra la etiqueta tal cual, en gris y sin motivo.

### Registrar survivor (existente)

- **Endpoint**: `POST /Crud/Crea`
- **IDs**: `idProceso: 2`, `model: "Q_SURVIVOR"`
- **Parámetros** (`data`): los mismos que envía `usePostSurvivorTeam`:
  - `ID_QUINIELA`, `ID_PARTICIPANTE`, `ID_PERIODO`: de `useGetMe`
  - `ID_EQUIPO_SUV`: equipo elegido
  - `SITUACION: "P"`, `SITUACION_R: ""`, `B_PAGO: false`, `B_RESUCITA: false`
- **Respuesta**: sin datos que use la pantalla.
- **Errores**: `estatus` 2 muestra `errorUs` en una alerta; `estatus` 3 muestra `errorNeg` en el modal, con `useHandleRequestStatus`.

## Código relacionado

### Nuevo

- `app/survivor/assistant/page.tsx`: página con `MainContainer` y `PageHeader`.
- `components/survivor/assistant/`: estado, recomendados, matriz, calendario y celda de probabilidad compartida.
- `types/survivor/`, `services/survivor/`, `hooks/queries/survivor/` y `hooks/mutations/survivor/`: según la skill `tanstack-query-hooks`.

### Se modifica

- `components/dashboard/SwiftActionsCard.tsx`: agregar el botón en `infoButtons`.

### Se reutiliza sin cambios

- `Card`, `Button`, `TeamLogo` e `Icon` de `components/shared/`. `TeamLogo` necesita que la última palabra del nombre del equipo coincida con el archivo del logo.
- `useGetMe`: `idQuiniela` e `idParticipante` para la consulta, y también `idPeriodo` para el registro. La semana y el cierre que se muestran vienen del asistente. La comparación de fecha límite ya existe en `MatchPrediction.tsx`.
- `hooks/mutations/usePostSurvivorTeam.ts`: referencia del payload. No se reutiliza el hook, porque muestra éxito sin revisar `estatus` y sus mensajes hablan de quiniela y usuario. El hook nuevo, al recibir `estatus` 1, invalida `["matches"]`, `["survivor"]`, `["survivorTeams"]`, `["survivorReport"]` y las queries del asistente.

### Adaptación visual

| Prototipo                               | En la web                                                       |
| --------------------------------------- | --------------------------------------------------------------- |
| Encabezado propio                       | `PageHeader`                                                    |
| Paneles y tarjetas                      | `Card`, con la selección en `blue-600`                          |
| Botones                                 | `Button`                                                        |
| Siglas o nombre del equipo              | `TeamLogo` con nombre donde haya espacio; siglas en las celdas  |
| Verde y rojo según probabilidad         | Escalas verde y roja de Tailwind, siempre con el número visible |
| Encabezado de tabla                     | `bg-blue-600 text-white`, como el reporte de survivor           |
| Aviso flotante                          | `useAlert`, mediante `useHandleRequestStatus`                   |
| Barlow Condensed, Inter y modo oscuro   | No se incluyen                                                  |
| "Ver origen de datos" y pie de prototipo | No se incluyen                                                  |

## Fuera de alcance

- Cambios en `/quiniela`: conserva su flujo actual, incluido el alta del survivor al enviar.
- Cambiar la elección desde el asistente: ahí es definitiva.
- Consultar a otros participantes: cada quien ve solo lo suyo.
- Alta de la entrada en el menú lateral: se hace en el backend.
- Cambios en el reporte `/survivor` y en la reactivación.

## Preguntas abiertas

- [ ] **PA-1**. ¿`$1` es `idQuiniela` y `$2` es `idParticipante`? En el ejemplo ambos valen 1; se asume ese orden porque es el de las demás consultas. Responde: usuario. Bloquea: CA-3.
- [ ] **PA-2**. ¿Cuáles son todos los valores de `etiqueta`? Solo se conoce `USAR AHORA`. Responde: usuario. Bloquea: colores y motivos de CA-6.
- [ ] **PA-3**. ¿Qué hace el backend si el survivor se guardó en el asistente y luego se envía la quiniela? Hoy `/quiniela` llama siempre a `/Crud/Crea`, no a `/Crud/Modifica`, así que hay que confirmar que actualice el registro y no lo duplique ni lo rechace. Responde: usuario con backend. Bloquea: nada, pero debe resolverse antes de publicar.
- [ ] **PA-4**. ¿El equipo de `idEquipoSuv` viene siempre en `equipos`? La respuesta no trae su nombre y en el ejemplo recortado el 30 no aparece en ninguna lista. ¿Qué valor llega si no hay elección? Responde: usuario con backend. Bloquea: CA-5 y CA-20.
- [ ] **PA-5**. ¿`bSurvivor: false` incluye también a quien nunca se inscribió? Si es así, el mensaje no debe afirmar que fue eliminado. Responde: usuario. Bloquea: solo el texto de CA-23.
- [ ] **PA-6**. ¿`bCapturaAbierta` depende solo de la fecha límite? En el ejemplo, `fLimite` es el 30 de noviembre, pero los Rams juegan esa semana el 15; con esa fecha se podría elegir un equipo cuyo partido ya terminó. Responde: usuario con backend. Bloquea: nada si son datos de prueba.
