---
name: tanstack-query-hooks
description: Crea o modifica hooks de datos con TanStack Query (useQuery/useMutation), servicios axios y tipos de respuesta de la API siguiendo las convenciones del proyecto. Usar al consumir un endpoint del backend, crear un hook en hooks/queries o hooks/mutations, un archivo en services, o tipar una respuesta.
---

# Hooks de datos

Todo endpoint nuevo se implementa en tres capas: **tipos → servicio → hook**. Muchos hooks existentes definen la petición y los tipos en el mismo archivo; no copies ese patrón, y no los migres salvo que se pida.

| Capa     | Ruta                                                     | Nombre                                                                     |
| -------- | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| Tipos    | `types/<dominio>/<dominio>.types.ts`                     | `<Verbo><Recurso>Response`, `<Verbo><Recurso>Variables`                    |
| Servicio | `services/<dominio>/<accion>.service.ts`                 | `<accion>`, p. ej. `getMe`                                                 |
| Hook     | `hooks/queries/<dominio>/` o `hooks/mutations/<dominio>/` | `use<Accion>.ts`, p. ej. `useGetMe.ts`                                     |

Usa el mismo `<dominio>` en las tres capas. Si faltan `idProceso`, `idQuery`, `idProcedure` o los campos de la respuesta, pregúntalos: no los inventes.

## Servicio

Solo arma el payload, llama a `axiosInstance` y retorna `response.data`. Sin `try/catch` ni transformaciones.

```typescript
export const getUserProfileEdit = async (
  cveUsuario: string,
): Promise<ApiResponse<UserProfileEditResponse>> => {
  const payload = { idProceso: 25, idQuery: 24, parmRemp: { $1: cveUsuario } };

  const response = await axiosInstance.post<
    ApiResponse<UserProfileEditResponse>
  >("/Query/Consulta", payload);

  return response.data;
};
```

`T` es el tipo de **un** registro, porque `ApiResponse<T>` ya declara `data: T[] | null`. Usa `ApiResponse<null>` si no devuelve datos.

## Query

```typescript
export const useGetUserProfileEdit = () => {
  const { data } = useGetMe();
  const user = data?.data?.[0];

  return useQuery<ApiResponse<UserProfileEditResponse>, ApiError>({
    queryKey: ["getUserProfileEdit", user?.cveUsuario],
    queryFn: () => getUserProfileEdit(user!.cveUsuario),
    enabled: !!user,
  });
};
```

- `queryKey`: nombre del servicio más **todos** los parámetros que recibe. Si falta uno, se muestran datos en caché de otra semana o usuario.
- `enabled: !!user` siempre que dependa de `useGetMe`.

## Mutation

Modelo: `services/user/login.service.ts` y `hooks/mutations/user/useLogin.ts`.

```typescript
export const useUpdateUserProfileEdit = () => {
  const { handleRequestStatus } = useHandleRequestStatus();
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<null>, ApiError, ProfileEditUpdateVariables>({
    mutationKey: ["updateUserProfileEdit"],
    mutationFn: updateUserProfileEdit,
    onSuccess: (data) => {
      if (data.estatus === 1) {
        queryClient.invalidateQueries({ queryKey: ["getUserProfileEdit"] });
      }
    },
    onSettled: (data, error) => {
      const requestData = data || error?.response?.data;
      handleRequestStatus({
        estatus: requestData?.estatus,
        errorUs: requestData?.errorUs ?? "",
        errorNeg: requestData?.errorNeg ?? [],
        error: error?.message ?? "",
        mensajeExito: "Perfil actualizado exitosamente",
      });
    },
  });
};
```

- `onSuccess` también se ejecuta con `estatus` 2 y 3: invalida o navega solo dentro de `if (data.estatus === 1)`.
- Invalida solo las queries afectadas. `useLogin` invalida todo porque cambia la sesión. Las keys existentes no siguen un único formato (`["matches"]`, `["getUsers"]`): confirma la key en su hook.

## Al terminar

Ejecuta `npm run typecheck && npm run lint`.
