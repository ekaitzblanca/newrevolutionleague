---
name: backend-entity-framework
description: 'Usa esta skill al cambiar entidades, DbContext, consultas LINQ, relaciones, rendimiento, transacciones o migraciones de Entity Framework Core.'
---

# Entity Framework Core

## Consultas

- Usa EF Core como vía principal de persistencia. Para E/S, usa métodos asíncronos y propaga el `CancellationToken` a `ToListAsync`, `SingleOrDefaultAsync`, `SaveChangesAsync` y operaciones de transacción cuando esté disponible. No ejecutes operaciones en paralelo sobre el mismo contexto.
- En lecturas sin actualización usa `AsNoTracking`. Filtra y pagina antes de materializar; aplica `OrderBy` y después `ThenBy` con un desempate estable. Proyecta solo los campos necesarios con `Select` o con una [proyección Mapster traducible](../backend-mapster/SKILL.md).
- Evita N+1: no consultes dentro de un bucle por cada resultado. Usa `Include` y `ThenInclude` solo si necesitas materializar la relación; revisa el SQL y el volumen cuando la consulta pueda cargar varias colecciones.

## Escrituras y esquema

- Agrupa los cambios de un caso de uso y llama a `SaveChangesAsync` una vez si es suficiente. Aprovecha su transacción para una sola unidad de escritura si el proveedor la admite; usa una transacción explícita si varias escrituras deben confirmarse o revertirse juntas. No mantengas transacciones abiertas durante llamadas externas.
- Configura claves primarias y foráneas, nulabilidad, relaciones, comportamiento al borrar, índices y restricciones de unicidad e integridad en el modelo. Usa Fluent API para configuraciones complejas y ubícalas según la convención de `Infrastructure/`.
- Comprueba el proveedor y versiones en el código existente. Revisa el SQL de las migraciones, la conservación de datos y el despliegue. No apliques migraciones destructivas ni modifiques esquemas existentes sin autorización explícita.

**Evita:** materializar para filtrar en memoria, bloquear con `.Result` o `.Wait()`, guardar dentro de bucles y usar SQL manual sin justificarlo. Si hace falta SQL, respeta la compatibilidad con el proveedor y aplica las reglas de [seguridad](../backend-security/SKILL.md).
