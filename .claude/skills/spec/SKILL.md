---
name: spec
description: Entrevista al usuario y escribe la especificación de un requerimiento nuevo en specs/, sin implementar código. Usar antes de desarrollar una funcionalidad o un cambio de alcance no trivial.
argument-hint: "[requerimiento]"
disable-model-invocation: true
---

# Especificación de un requerimiento

Requerimiento: $ARGUMENTS

Si está vacío, pregunta qué se quiere construir antes de continuar.

El resultado es un único archivo, `specs/<slug>/spec.md`, que otra sesión sin acceso a esta conversación pueda implementar. No crees ni modifiques ningún otro archivo.

## 1. Investiga

Lee el código relacionado: página, componentes, hooks, servicios y tipos. Identifica qué se puede reutilizar y qué comportamiento actual cambiaría. Revisa también si `specs/` ya tiene una spec del tema; si existe, propón actualizarla en vez de crear otra.

## 2. Entrevista

Usa `AskUserQuestion`, en rondas, hasta que ninguna respuesta pendiente pueda cambiar lo que se construye.

- Pregunta solo lo que el código no responde. Cada pregunta debe mencionar lo que encontraste y ofrecer opciones concretas, con la recomendada primero.
- Empieza por el objetivo y el alcance: sus respuestas determinan el resto.
- Si una respuesta contradice el código u otra respuesta, señálalo y acláralo.

Cubre lo que aplique:

- **Alcance**: qué problema resuelve, para quién (participante o administrador) y qué queda fuera.
- **Reglas de negocio**: semana actual o anteriores, fechas límite, partidos ya iniciados, permisos.
- **Contrato con el backend**: si la operación ya existe, sus IDs, parámetros, campos de respuesta y errores de negocio (`errorNeg`).
- **Estados de la interfaz**: carga, vacío, error, éxito y comportamiento en móvil.
- **Navegación**: ruta, si es pública y si requiere una entrada en el menú, que viene del backend.

Los IDs, tablas y campos del backend salen de un hook existente o del usuario. Si el usuario no los conoce, regístralos en Preguntas abiertas; nunca los inventes ni ofrezcas valores supuestos como opciones.

## 3. Escribe la spec

`<slug>` es un nombre corto en kebab-case, sin acentos, p. ej. `recordatorio-prediccion`. Escribe en español con esta estructura:

```markdown
# <Título>

## Objetivo

Qué problema resuelve y para quién, en 2 o 3 frases.

## Historias de usuario

- **HU-1**: Como <rol>, quiero <acción> para <beneficio>.

## Criterios de aceptación

- [ ] **CA-1** (HU-1): Dado <contexto>, cuando <acción>, entonces <resultado observable>.

## Contrato de API

### <Operación> (existente | nueva)

- **Endpoint**: `POST /Query/Consulta`
- **IDs**: `idProceso`, `idQuery` o `idProcedure`, o `model` en `/Crud/*`
- **Parámetros**: `$1` = <significado y origen>, o los campos de `data` en `/Crud/*`
- **Respuesta**: campos y tipos de un registro
- **Errores**: qué ve el usuario con `estatus` 2 y 3

## Código relacionado

- `ruta/archivo.tsx`: qué se reutiliza o qué cambia

## Fuera de alcance

- Lo que se descartó y por qué.

## Preguntas abiertas

- [ ] <Pregunta>. Responde: <quién>. Bloquea: <CA-n o nada>.
```

- Cada criterio se debe poder comprobar usando la app o con un comando. «Funciona correctamente» o «es rápido» no son criterios. Incluye los casos de error y vacío, no solo el camino feliz.
- Si el cambio no usa el backend, escribe «No aplica» en Contrato de API.
- Registra las decisiones del usuario, no tus suposiciones. Lo que quede sin confirmar va en Preguntas abiertas.

## 4. Cierra

Relee la spec y corrige contradicciones, criterios no verificables y datos del backend sin fuente. Después muestra la ruta del archivo, las decisiones principales y las preguntas que bloquean la implementación. Pide al usuario que la revise y aplica sus correcciones.

No implementes. Cuando la spec esté aprobada, sugiere empezar una sesión nueva con `Implementa specs/<slug>/spec.md`.
