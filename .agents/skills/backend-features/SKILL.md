---
name: backend-features
description: 'Usa esta skill al crear o cambiar funcionalidades, casos de uso, servicios y contratos internos o públicos del backend.'
---

# Funcionalidades y servicios

1. Localiza la feature que ya posee la regla de negocio. Usa `Requests/` para entradas HTTP y filtros, `Commands/` para operaciones internas de escritura y `Dtos/` para datos de salida, con los mismos nombres en los namespaces. No crees un command para cada lectura ni una carpeta antes de necesitarla.
2. Haz que el servicio coordine el caso de uso: comprobar reglas de negocio, consultar o modificar datos con EF Core y devolver DTO o un resultado que el controlador pueda traducir a HTTP. No devuelvas entidades, `IQueryable` ni tipos de MVC.
3. Usa DTO distintos cuando los consumidores necesiten contratos distintos, no por simetría. Conserva semántica, tipos y nulabilidad de los contratos publicados. Si una escritura recibe un identificador en la ruta y en el cuerpo, evita la duplicación o comprueba que coincidan.
4. Mantén servicios cohesivos y métodos pequeños. En cada `FeatureService.cs` que consume un controlador, declara primero `IFeatureService` y después `FeatureService : IFeatureService`. Inyecta la interfaz en el controlador y registra el par en `Program.cs` con `AddScoped<IFeatureService, FeatureService>()`, respetando los entornos donde se expone la funcionalidad. No crees interfaces para clases auxiliares sin una frontera real. Si dos features necesitan colaborar, define quién posee el dato o la regla y conserva una dependencia unidireccional.
5. Usa nombres descriptivos en inglés y namespaces coherentes con el proyecto y las carpetas. Respeta las convenciones de C# existentes, limita la visibilidad al uso real, modela la nulabilidad y extrae constantes con significado. Comenta el porqué de decisiones no evidentes.

En los CRUD de tablas existentes, las propiedades de entidades, DTO, comandos y requests que correspondan a columnas conservan el nombre exacto de PostgreSQL, también en C# y en JSON (por ejemplo, `id_member` y `platform_id`, no `IdMember` ni `platformId`). Esta regla no obliga a incluir todas las columnas en cada contrato: excluye de las escrituras los identificadores generados y los campos que el cliente no deba modificar. No cambies la política global de serialización ni renombres contratos publicados sin autorización.

Nombra los contratos de escritura según su acción: `Create{Entity}Command`, `Update{Entity}Command` o `Delete{Entity}Command`, y usa el mismo patrón con sufijo `Request` en la API. Separa creación y actualización aunque tengan los mismos campos; no uses nombres genéricos como `Save`. No crees un request o comando vacío si para borrar basta el identificador de la ruta. Los DTO de salida terminan en `Dto`, por ejemplo `MemberDto`.

Para listados que devuelven directamente una colección de DTO, usa `List<TDto>` en la interfaz del servicio, la implementación y el controlador, en lugar de `IReadOnlyList<TDto>`.

## CRUD de referencia

- Sigue la estructura de [Members](../../../backend/Features/Members) y usa nombres en singular para el servicio y su interfaz: `MemberService` e `IMemberService`. Usa un constructor clásico que reciba `ApplicationDbContext` y lo asigne a un campo `private readonly`.
- Usa dos sobrecargas de `Get` (lista e identificador) y los métodos `Create`, `Update` y `Delete`, sin sufijo `Async` aunque devuelvan `Task`. `Create` y `Update` devuelven el identificador real de la entidad (`Guid` para una clave UUID, `int` para una clave entera); `Delete` devuelve un `bool`. Nunca conviertas un fallo inesperado en `false`.
- El listado básico devuelve todos los registros, sin parámetros de paginación, como en Members. Añade filtros, paginación u ordenación contractual solo cuando el recurso lo requiera.
- Para una edición parcial, como la de Members, modela los campos editables como anulables en el request y el command. Define si `null` conserva el valor (como hace Members) o permite borrarlo; no copies esa semántica si el recurso necesita distinguir ambos casos.

**Evita:** servicios que concentren toda la liga, lógica repetida en varios casos de uso, abreviaturas oscuras, valores mágicos, null-forgiving para silenciar advertencias y refactorizaciones no relacionadas.

Para persistencia y conversión, consulta [Entity Framework Core](../backend-entity-framework/SKILL.md) y [Mapster](../backend-mapster/SKILL.md).
