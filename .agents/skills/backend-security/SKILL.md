---
name: backend-security
description: 'Usa esta skill para implementar o revisar autenticación, permisos, CORS, secretos, persistencia segura, archivos o protección de datos personales en backend/.'
---

# Seguridad y configuración del backend

- **Acceso.** Reutiliza la autenticación existente; no añadas un segundo mecanismo. Protege endpoints no públicos con políticas explícitas y mínimo privilegio. Comprueba en el servidor tanto el permiso para la operación como el acceso al recurso concreto; un identificador suministrado por el cliente no prueba pertenencia. No dependas de controles de Angular para autorizar.
- **Configuración.** Deja en `appsettings.json` solo valores no sensibles. Separa entornos mediante los proveedores de configuración del proyecto. Usa Secret Manager para desarrollo si aplica, y variables de entorno o un almacén de secretos en despliegue. Registra PostgreSQL con `AddDbContext` y `UseNpgsql`, leyendo la cadena con `GetConnectionString`. Conserva la clave del proyecto (`NewRevolutionLeagueDB`): su variable de entorno es `ConnectionStrings__NewRevolutionLeagueDB`. No versiones ni imprimas credenciales; informa claramente cuando falte configuración obligatoria.
- **CORS.** Permite solo los orígenes, métodos y cabeceras que necesite el frontend para cada entorno. No mezcles orígenes abiertos con credenciales. CORS no sustituye a autenticación ni autorización.
- **Datos.** Prefiere LINQ. Si hay SQL manual aprobado, parametriza valores y limita los nombres dinámicos (columnas u orden) a una lista permitida; no concatenes entradas. Evita la asignación masiva con contratos específicos y listas de campos modificables; toma identidad, roles y auditoría de fuentes del servidor. Minimiza datos personales en DTO y logs, limita acceso y respeta las políticas de retención existentes.
- **Archivos.** Si un endpoint acepta archivos, fija límites de tamaño y cantidad, comprueba tipos permitidos e inspecciona el contenido sin confiar solo en extensión o MIME declarado. Genera nombres de almacenamiento y guarda fuera del directorio público, sin permisos de ejecución. No construyas rutas con el nombre recibido.

**Evita:** secretos en commits o logs, autorización solo por interfaz, confiar en roles enviados por el cliente, campos sensibles enlazados directamente y aceptar archivos sin límites.
