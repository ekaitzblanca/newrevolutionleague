---
name: backend-entity-framework
description: 'Usa esta skill al cambiar entidades, DbContext, consultas LINQ, relaciones, rendimiento, transacciones o migraciones de Entity Framework Core.'
---

# Entity Framework Core

## Consultas

- Usa EF Core como vía principal de persistencia. Para E/S, usa métodos asíncronos como `ToListAsync`, `SingleOrDefaultAsync` y `SaveChangesAsync`, sin añadir ni propagar `CancellationToken`. No ejecutes operaciones en paralelo sobre el mismo contexto.
- En lecturas sin actualización usa `AsNoTracking`. Para listados básicos sin filtros ni paginación, sigue la [skill de funcionalidades](../backend-features/SKILL.md). Cuando haya filtros, ordenación o paginación, aplícalos antes de materializar; usa un desempate estable al paginar. Para consultas que necesiten solo parte de la entidad, usa `Select` o una [proyección Mapster traducible](../backend-mapster/SKILL.md).
- Evita N+1: no consultes dentro de un bucle por cada resultado. Usa `Include` y `ThenInclude` solo si necesitas materializar la relación; revisa el SQL y el volumen cuando la consulta pueda cargar varias colecciones.

## Escrituras y esquema

- Agrupa los cambios de un caso de uso y llama a `SaveChangesAsync` una vez si es suficiente. Aprovecha su transacción para una sola unidad de escritura si el proveedor la admite; usa una transacción explícita si varias escrituras deben confirmarse o revertirse juntas. No mantengas transacciones abiertas durante llamadas externas.
- Para tablas existentes, sigue el patrón de [Member](../../../backend/Models/Entities/Member.cs): declara `[Table]` en la entidad y `[Column]` en sus propiedades con sus nombres exactos, aunque coincidan con los nombres de C#. Las tablas del backend están en `public`: omite `Schema` en `[Table]` y usa el `search_path` de PostgreSQL, que debe resolver las tablas en `public`. Configura en `OnModelCreating` las claves y los valores generados por PostgreSQL, y modela las relaciones, restricciones y demás detalles del esquema cuando correspondan.
- En el CRUD sencillo, añade con `Add`, carga la entidad con seguimiento para actualizar únicamente los campos editables o borrarla con `Remove`, y llama una vez a `SaveChangesAsync` por operación.
- No uses `required`, `null!` ni `#pragma` para las propiedades de las entidades. Usa propiedades simples, sin valores ficticios. Mantén los tipos anulables solo para columnas que admitan `NULL` y la validación obligatoria en los requests. Si quedan avisos de inicialización, infórmalos en vez de ocultarlos.
- En este backend, PostgreSQL ya define el esquema: mapea las tablas existentes sin crear ni aplicar migraciones de EF Core. No añadas `Microsoft.EntityFrameworkCore.Design` ni llames a `Migrate` o `EnsureCreated`. Si el modelo requiere un cambio de esquema, comunícalo antes de modificar la base de datos. Para los nombres de las propiedades, sigue la convención de [funcionalidades](../backend-features/SKILL.md).

**Evita:** materializar para filtrar en memoria, bloquear con `.Result` o `.Wait()`, guardar dentro de bucles y usar SQL manual sin justificarlo. Si hace falta SQL, respeta la compatibilidad con el proveedor y aplica las reglas de [seguridad](../backend-security/SKILL.md).
