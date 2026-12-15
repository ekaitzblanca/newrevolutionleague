---
name: backend-controllers
description: 'Usa esta skill al añadir o modificar controladores, rutas REST, métodos HTTP, contratos públicos u operaciones OpenAPI en backend/.'
---

# Controladores y API REST

- Usa `Controllers/` para la capa HTTP. Recibe `Request` tipados, convierte a `Command` con Mapster cuando corresponda, pasa el `CancellationToken` al servicio y traduce el resultado a un estado HTTP. No accedas al contexto, ejecutes consultas ni devuelvas entidades.
- Nombra rutas con recursos en plural y no con verbos. Usa rutas anidadas cuando el padre forme parte de la identidad; por ejemplo, `GET /seasons/{seasonId}/divisions/{divisionId}` si una división se identifica dentro de su temporada. Respeta prefijos, rutas y versiones ya publicados.

| Método | Semántica y respuesta habitual |
|---|---|
| `GET` | Lectura sin mutación: `200`; `404` para un recurso individual que no existe. Una colección válida sin resultados devuelve `200` con una lista vacía. |
| `POST` | Creación: `201` con `Location` apuntando al recurso creado, por ejemplo mediante `CreatedAtAction`. Usa `202` solo si se acepta un trabajo que aún no ha concluido. |
| `PUT` | Reemplazo completo e idempotente: `200` con el recurso o `204` sin cuerpo. |
| `PATCH` | Actualización parcial: distingue campo omitido de valor nulo y limita los campos modificables. Usa `200` o `204`. |
| `DELETE` | Eliminación idempotente en sus efectos: `204` si no hay cuerpo. Mantén la convención acordada para un recurso ya ausente. |

- Define filtros, ordenación y paginación con parámetros tipados. Valida rangos y tamaños y limita los campos de ordenación a una lista permitida. Documenta valores por defecto, criterio de desempate y formato de la respuesta paginada.
- Documenta en OpenAPI, cuando esté disponible, los DTO, parámetros, estados y errores reales. Contrasta nombres JSON, tipos y nulabilidad con lo que consume Angular antes de publicar un cambio; no rompas contratos sin autorización.

**Evita:** respuestas `200` con errores en el cuerpo, cambiar estado con `GET` y poner reglas de negocio en un controlador. Para errores y sus estados, consulta [validación](../backend-validation/SKILL.md).
