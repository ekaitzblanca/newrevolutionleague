---
name: backend-validation
description: 'Usa esta skill al definir validación de entradas, reglas de negocio, respuestas de error, ProblemDetails, excepciones o logging del backend.'
---

# Validaciones y gestión de errores

1. **Entrada:** valida formato, obligatoriedad y rangos en el límite HTTP. No uses el modificador C# `required` en los requests; usa `[Required]` para validar los campos obligatorios con ASP.NET Core. Con `[ApiController]`, aprovecha la respuesta automática de validación cuando esté habilitada. No añadas otra biblioteca si esto basta.
2. **Negocio:** valida en el servicio las reglas que dependen del estado o de los datos. Mantén en la base de datos las restricciones de integridad que también deben cumplirse bajo concurrencia. Trata los rechazos previstos como resultados explícitos o excepciones específicas si aportan valor y encajan con el código existente.
3. **Respuesta:** centraliza el tratamiento de excepciones no controladas en el mecanismo existente (por ejemplo, `IExceptionHandler` cuando sea compatible). Usa `ProblemDetails` y `ValidationProblemDetails` si el proyecto los admite. Mantén una forma estable y un código de error reconocible por el cliente cuando lo necesite.

Usa `400` para entrada inválida, `401` si falta autenticación válida, `403` si el usuario autenticado no tiene permiso, `404` para un recurso no encontrado, `409` para conflictos con el estado actual y `500` para fallos inesperados. No conviertas una cancelación solicitada por el cliente en un error de negocio ni en un `500`.

Registra fallos inesperados con `ILogger` y propiedades estructuradas, por ejemplo el identificador de traza y el contexto de la operación. Evita registrar el mismo fallo en varias capas. No incluyas secretos ni datos personales innecesarios, y no envíes al cliente trazas, SQL ni detalles internos.

**Evita:** `try/catch` que solo vuelve a lanzar o que oculta el fallo, `catch` general fuera del límite global sin recuperación real, y valores por defecto que aparenten éxito.
