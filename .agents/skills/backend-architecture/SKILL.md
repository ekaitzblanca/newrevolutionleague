---
name: backend-architecture
description: 'Usa esta skill al diseñar o revisar la estructura, la dirección de dependencias y las responsabilidades de la API ASP.NET Core en backend/.'
---

# Arquitectura del backend

## Cómo decidir dónde va un cambio

1. Revisa la [estructura del backend en AGENTS.md](../../../AGENTS.md#estructura-del-backend) y cómo resuelve el código actual una tarea equivalente. Conserva los nombres y los límites existentes; si difieren de la estructura prevista, explica la diferencia antes de una reorganización.
2. Pon cada regla y caso de uso en `Features/<Feature>/`. El controlador se ocupa del protocolo; el servicio de la feature no depende de MVC ni conoce códigos HTTP. Se permite que el servicio use el `DbContext` directamente: no hace falta ocultar EF Core tras capas que repitan su API.
3. Ubica entidades, enums y el contexto en `Models/`. Deja en `Infrastructure/` el registro técnico de dependencias, las configuraciones de EF Core y Mapster, los middlewares y los adaptadores de autenticación, archivos o servicios externos. No pongas allí reglas de negocio.
4. Usa `Program.cs` como raíz de composición. Extrae registros a extensiones en `Infrastructure/` cuando mejoren la lectura. Usa inyección por constructor y duraciones acordes al uso; no captures un servicio con ámbito de petición dentro de un singleton.
5. Mueve algo a `Common/` solo si varias features comparten la misma responsabilidad y semántica. Documenta en `Documentation/` las decisiones que cambien límites, dependencias o convenciones.

## Evita

- Proyectos separados por capa, dependencias circulares entre features y un `Common/` que acumule código sin dueño.
- Service locator, estado global mutable, interfaces para cada clase, MediatR, CQRS completo y repositorios genéricos sin un problema concreto que los justifique.
