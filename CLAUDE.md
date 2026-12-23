# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Frontend for an NFL pool ("quiniela") app: weekly predictions, survivor pool, standings, and admin processes. Next.js 15 App Router, React 19, TypeScript, Tailwind 4, TanStack Query, Formik + Yup. The backend is a separate service, not in this repo. All UI text is in Spanish.

## Commands

```bash
npm run dev        # dev server (Turbopack), http://localhost:3000
npm run build
npm run typecheck && npm run lint
npx tsc --noEmit   # typecheck only
```

There is no test framework or test script.

`NEXT_PUBLIC_API_BASE_URL` (see `.env.example`) must point at the backend. It is inlined at build time, so changing it requires a rebuild.

## Architecture

### Backend contract

There are no REST-style resources. Nearly every call, reads included, is a `POST` through `api/axiosInstance.ts` (cookies sent, 15s timeout) to one of a few generic endpoints. The IDs in the payload select the operation:

| Endpoint                                      | Payload                                                                                                |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `/Query/Consulta`                             | `idProceso`, `idQuery`, `parmRemp: { $1, $2, ... }`                                                    |
| `/Query/Procedure`                            | `idProceso`, `idProcedure`, `parmRemp: { $1, $2, ... }`                                                |
| `/Crud/Crea`, `/Crud/Modifica`, `/Crud/BulkU` | `idProceso`, `model` (DB table), `data` with DB column names (`ID_PARTICIPANTE`); an array for `BulkU` |

`parmRemp` parameters are positional. The IDs are defined by the backend and cannot be derived here: reuse them from an existing hook or ask, never invent them.

Responses use the envelope `ApiResponse<T>` (`types/api/ApiResponse.ts`). `data` is always `T[] | null`, so single records are read as `data?.data?.[0]`. **An HTTP success can still be a failure**, so check `estatus`:

- `1`: success
- `2`: user-facing error in `errorUs`
- `3`: business errors in `errorNeg[]`

`useHandleRequestStatus` (`utils/showRequestStatus/`) maps these to UI: an alert for 1, 2 and unknown values, the error modal for 3. Mutations usually call it in `onSettled` with `data || error?.response?.data`, and pass the success text as `mensajeExito`.

### Data layer

Components call hooks in `hooks/queries` and `hooks/mutations`, never axios directly. Many hooks define their request function inline; the user hooks and some newer ones put it in `services/*.service.ts`.

`useGetMe` (query key `["getMe"]`) is the source of session state. It supplies `idQuiniela`, `idParticipante` and `idPeriodo` (the current week), which most other hooks pass as parameters. Hooks that depend on it should set `enabled: !!user`; several existing ones omit this and use `user!`.

### Auth and navigation

- `middleware.ts` only checks that the `auth_token` cookie exists, and redirects to `/login` if not. New public pages must be added to its `PUBLIC_ROUTES`.
- The sidebar menu tree comes from the backend (`useGetMenu`), so adding a page under `app/` does not add it to the menu.

### UI

- `app/layout.tsx` mounts the global providers. Use `useAlert` (toast), `useModal` (`openModal(<Node />)`) and `useError` (business error list) from `context/` rather than mounting new instances.
- Pages wrap their content in `MainContainer`, usually with a `PageHeader`. Feature components live in `components/<route>/`, reusable ones in `components/shared/`, and the app shell in `components/ui/`.
- `TeamLogo` derives the image path from the last word of the team name, lowercased: `public/images/logos/<word>.png`. File names must match exactly.

### Disabled form builder

The metadata-driven CRUD form builder (`app/form/[formKey]`, `components/form/Catalog*`, `utils/Catalog/catalog.ts`, and the create/update hooks in `hooks/mutations/form`) is mostly commented out and its page renders nothing. Don't use it as a pattern. Its commented imports use `@/utils/catalog/catalog`, but the directory is `Catalog`, which will break on case-sensitive systems such as the Docker build if re-enabled.
