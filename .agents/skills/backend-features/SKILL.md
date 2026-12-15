---
name: backend-features
description: 'Usa esta skill al crear o cambiar funcionalidades, casos de uso, servicios y contratos internos o públicos del backend.'
---

# Funcionalidades y servicios

1. Localiza la feature que ya posee la regla de negocio. Usa `Request/` para entradas HTTP y filtros, `Command/` para operaciones internas de escritura y `Dto/` para datos de salida. No crees un command para cada lectura ni una carpeta antes de necesitarla.
2. Haz que el servicio coordine el caso de uso: comprobar reglas de negocio, consultar o modificar datos con EF Core y devolver DTO o un resultado que el controlador pueda traducir a HTTP. No devuelvas entidades, `IQueryable` ni tipos de MVC.
3. Usa DTO distintos cuando los consumidores necesiten contratos distintos, no por simetría. Conserva semántica, tipos y nulabilidad de los contratos publicados. Si una escritura recibe un identificador en la ruta y en el cuerpo, evita la duplicación o comprueba que coincidan.
4. Mantén servicios cohesivos y métodos pequeños. Usa interfaces solo si hay una frontera real o una implementación sustituible. Si dos features necesitan colaborar, define quién posee el dato o la regla y conserva una dependencia unidireccional.
5. Usa nombres descriptivos en inglés y namespaces coherentes con el proyecto y las carpetas. Respeta las convenciones de C# existentes, limita la visibilidad al uso real, modela la nulabilidad y extrae constantes con significado. Comenta el porqué de decisiones no evidentes.

**Evita:** servicios que concentren toda la liga, lógica repetida en varios casos de uso, abreviaturas oscuras, valores mágicos, null-forgiving para silenciar advertencias y refactorizaciones no relacionadas.

Para persistencia y conversión, consulta [Entity Framework Core](../backend-entity-framework/SKILL.md) y [Mapster](../backend-mapster/SKILL.md).
