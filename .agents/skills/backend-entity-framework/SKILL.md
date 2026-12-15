---
name: backend-entity-framework
description: 'Usa esta skill al cambiar entidades, DbContext, consultas LINQ, relaciones, rendimiento, transacciones o migraciones de Entity Framework Core.'
---

# Entity Framework Core

## Consultas

- Usa EF Core como vía principal de persistencia. Para E/S, usa métodos asíncronos como `ToListAsync`, `SingleOrDefaultAsync` y `SaveChangesAsync`, sin añadir ni propagar `CancellationToken`. No ejecutes operaciones en paralelo sobre el mismo contexto.
- En lecturas sin actualización usa `AsNoTracking`. Filtra y pagina antes de materializar; aplica `OrderBy` y después `ThenBy` con un desempate estable. Proyecta solo los campos necesarios con `Select` o con una [proyección Mapster traducible](../backend-mapster/SKILL.md).
- Evita N+1: no consultes dentro de un bucle por cada resultado. Usa `Include` y `ThenInclude` solo si necesitas materializar la relación; revisa el SQL y el volumen cuando la consulta pueda cargar varias colecciones.

## Escrituras y esquema

- Agrupa los cambios de un caso de uso y llama a `SaveChangesAsync` una vez si es suficiente. Aprovecha su transacción para una sola unidad de escritura si el proveedor la admite; usa una transacción explícita si varias escrituras deben confirmarse o revertirse juntas. No mantengas transacciones abiertas durante llamadas externas.
- En el `DbContext`, configura explícitamente la tabla y el esquema de cada entidad con `ToTable`, aunque coincidan con el nombre del `DbSet`. Configura claves primarias y foráneas, nulabilidad, relaciones, comportamiento al borrar, índices y restricciones de unicidad e integridad en el modelo. Usa Fluent API para configuraciones complejas y ubícalas según la convención de `Infrastructure/`.
- No uses `required`, `null!` ni `#pragma` para las propiedades de las entidades. Usa propiedades simples, sin valores ficticios. Mantén los tipos anulables solo para columnas que admitan `NULL` y la validación obligatoria en los requests. Si quedan avisos de inicialización, infórmalos en vez de ocultarlos.
- En este backend, PostgreSQL ya define el esquema: mapea las tablas existentes sin crear ni aplicar migraciones de EF Core. No añadas `Microsoft.EntityFrameworkCore.Design` ni llames a `Migrate` o `EnsureCreated`. Si el modelo requiere un cambio de esquema, comunícalo antes de modificar la base de datos. Para los nombres de las propiedades, sigue la convención de [funcionalidades](../backend-features/SKILL.md).

**Evita:** materializar para filtrar en memoria, bloquear con `.Result` o `.Wait()`, guardar dentro de bucles y usar SQL manual sin justificarlo. Si hace falta SQL, respeta la compatibilidad con el proveedor y aplica las reglas de [seguridad](../backend-security/SKILL.md).
