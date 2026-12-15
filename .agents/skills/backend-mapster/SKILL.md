---
name: backend-mapster
description: 'Usa esta skill al mapear Request, Command, entidades, DTO o colecciones con Mapster y al proyectar consultas de EF Core.'
---

# Mapster

- Usa Mapster como herramienta estándar. Mapea `Request → Command` en el controlador cuando el contrato HTTP difiera de la operación. Mapea `Command → Entity` al crear si es una asignación de datos, y `Entity → Dto` para la salida. Aplica la configuración de los elementos también al adaptar colecciones.
- Usa `Adapt` para objetos ya materializados, reutilizando la configuración registrada. Centraliza mapeos personalizados en `Infrastructure/`, con una configuración efectiva por par origen/destino. Sigue el mecanismo ya presente; no construyas configuraciones por petición.
- En actualizaciones, carga y autoriza primero la entidad. Aplica solo los campos editables mediante una configuración explícita o mediante operaciones del modelo. Protege identificadores, auditoría, campos sensibles y relaciones no editables. Conserva la distinción entre campo omitido y `null` en cambios parciales.
- Para lecturas con EF Core, usa `ProjectToType<TDto>` si el proveedor puede traducir la expresión. Aplica primero los filtros, el orden y la paginación; materializa después. Si el mapeo no es traducible, usa una proyección `Select` explícita en lugar de cargar entidades completas como atajo.

```csharp
var items = await query
    .ProjectToType<DivisionDto>(mappingConfig)
    .ToListAsync(cancellationToken);
```

**Evita:** `Adapt` sin restricciones hacia una entidad existente, mapeos manuales repetitivos, configuraciones duplicadas y mapeos que consulten servicios, autoricen o decidan reglas de negocio. No introduzcas AutoMapper ni otra biblioteca de mapeo.
