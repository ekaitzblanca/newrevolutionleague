---
name: backend-controllers
description: 'Usa esta skill al añadir o modificar controladores, rutas REST, métodos HTTP, contratos públicos u operaciones OpenAPI en backend/.'
---

# Controladores y API REST

- Usa `Controllers/` para la capa HTTP. Recibe `Request` tipados, convierte a `Command` con Mapster cuando corresponda y traduce el resultado a un estado HTTP. No accedas al contexto, ejecutes consultas ni devuelvas entidades.
- Usa un constructor clásico para asignar la interfaz del servicio a un campo `private readonly`. Escribe las acciones con cuerpo de bloque y marca con `[FromBody]` los requests JSON. Deja los errores inesperados al manejador global; no copies los `catch (Exception)` de Members que devuelven `ex.ToString()` al cliente. Trata un identificador inexistente como un resultado esperado, no como un `500`.
- No añadas `CancellationToken` a los endpoints ni a las firmas de los servicios del backend. No refactorices firmas existentes solo por esta convención si la tarea no lo pide.
- En las acciones CRUD, asigna el resultado del servicio a una variable local tipada y devuélvela en una instrucción separada, como en Members; no uses `return await`.
- Nombra rutas con recursos en plural y no con verbos. Usa rutas anidadas cuando el padre forme parte de la identidad; por ejemplo, `GET /seasons/{seasonId}/divisions/{divisionId}` si una división se identifica dentro de su temporada. Respeta prefijos, rutas y versiones ya publicados.

Para un CRUD básico nuevo, sigue [MembersController](../../../backend/Controllers/MembersController.cs): controlador en plural con `[Route("[controller]")]` y `[ApiController]`, dos acciones `Get` (lista e identificador) y acciones `Create`, `Update` y `Delete`. Usa `Task<ActionResult<T>>` y devuelve el valor directamente en éxito (`List<TDto>`, DTO, identificador o `bool`), sin `Ok`, `CreatedAtAction` ni `NoContent`. Así, las escrituras devuelven `200` con cuerpo. Conserva los contratos existentes si el CRUD no es nuevo. No copies la exposición sin autorización ni la semántica parcial de `PUT` de Members sin comprobar qué requiere el recurso.

Para endpoints que no sigan ese contrato de CRUD básico, usa estas convenciones:

| Método | Semántica y respuesta habitual |
|---|---|
| `GET` | Lectura sin mutación: `200`; `404` para un recurso individual que no existe. Una colección válida sin resultados devuelve `200` con una lista vacía. |
| `POST` | Creación: `201` con `Location` apuntando al recurso creado, por ejemplo mediante `CreatedAtAction`. Usa `202` solo si se acepta un trabajo que aún no ha concluido. |
| `PUT` | Reemplazo completo e idempotente: `200` con el recurso o `204` sin cuerpo. |
| `PATCH` | Actualización parcial: distingue campo omitido de valor nulo y limita los campos modificables. Usa `200` o `204`. |
| `DELETE` | Eliminación idempotente en sus efectos: `204` si no hay cuerpo. Mantén la convención acordada para un recurso ya ausente. |

- Define filtros, ordenación y paginación con parámetros tipados. Valida rangos y tamaños y limita los campos de ordenación a una lista permitida. Documenta valores por defecto, criterio de desempate y formato de la respuesta paginada.
- Mantén Swagger UI y su documento OpenAPI habilitados con NSwag en todos los entornos, también en producción. Eso no hace públicos los endpoints restringidos: la documentación de cada entorno debe reflejar las rutas que realmente se exponen allí.
- No añadas atributos `ProducesResponseType` por defecto. Deja que Swagger infiera la documentación a partir de las firmas de los controladores y no cambies los estados HTTP reales para adaptarlos a esa inferencia. Contrasta nombres JSON, tipos y nulabilidad con lo que consume Angular antes de publicar un cambio; no rompas contratos sin autorización.

**Evita:** respuestas `200` con errores en el cuerpo, cambiar estado con `GET` y poner reglas de negocio en un controlador. Para errores y sus estados, consulta [validación](../backend-validation/SKILL.md).
