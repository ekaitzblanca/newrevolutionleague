---
name: backend-mapster
description: 'Usa esta skill al mapear Request, Command, entidades, DTO o colecciones con Mapster y al proyectar consultas de EF Core.'
---

# Mapster

- Usa Mapster como herramienta estándar. Mapea `Request → Command` en el controlador cuando el contrato HTTP difiera de la operación. Mapea `Command → Entity` al crear si es una asignación de datos, y `Entity → Dto` para la salida. Aplica la configuración de los elementos también al adaptar colecciones.
- Usa `Adapt` para objetos ya materializados, reutilizando la configuración registrada. Centraliza mapeos personalizados en `Infrastructure/`, con una configuración efectiva por par origen/destino. Sigue el mecanismo ya presente; no construyas configuraciones por petición.
- En actualizaciones, carga y autoriza primero la entidad. Aplica solo los campos editables mediante una configuración explícita o mediante operaciones del modelo. Protege identificadores, auditoría, campos sensibles y relaciones no editables. Conserva la distinción entre campo omitido y `null` en cambios parciales.
- En el CRUD básico, cuando el DTO usa todos los campos de la entidad, sigue [MemberService](../../../backend/Features/Members/MemberService.cs): lee con `AsNoTracking`, materializa con un método asíncrono y adapta a `TDto` o `List<TDto>`. Si el DTO solo usa parte de la entidad, proyecta los campos necesarios con `ProjectToType<TDto>` si es traducible o con `Select`. Aplica filtros, ordenación y paginación antes de materializar cuando correspondan.

```csharp
var items = await query
    .ProjectToType<DivisionDto>(mappingConfig)
    .ToListAsync();
```

**Evita:** `Adapt` sin restricciones hacia una entidad existente, mapeos manuales repetitivos, configuraciones duplicadas y mapeos que consulten servicios, autoricen o decidan reglas de negocio. No introduzcas AutoMapper ni otra biblioteca de mapeo.
