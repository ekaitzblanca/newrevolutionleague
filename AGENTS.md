# Project instructions

## Purpose
Angular lives in `frontend/` and the ASP.NET Core API lives in `backend/`. Follow the section for the application you are changing. Repository-wide tooling remains at the root.

## Frontend

### Stack
- Angular 21 with standalone components and Angular Router.
- TypeScript 5.9 with strict compiler and template checks.
- RxJS 7.8, Angular Signals, Reactive Forms, and HttpClient as provided by Angular.
- CSS for styling, using Grid and Flexbox for layouts.
- Tests use the Angular CLI unit-test builder with Vitest 4.
- PrimeNG, PrimeIcons, and a translation library are not currently installed.

### Architecture
- Follow pragmatic Clean Architecture, SOLID, separation of concerns, and dependency inversion.
- Keep presentation, application/domain logic, and infrastructure responsibilities distinct.
- Follow the required `frontend/src/app/` areas: `components`, `environments`, `guards`, `interfaces`, `layouts`, `pages`, and `services`; keep translations under `frontend/src/i18n/`.
- Keep dependencies flowing toward stable contracts; avoid circular dependencies and unnecessary abstractions.
- Prefer Angular DI. Add an `InjectionToken` only when a real boundary or replaceable implementation needs it.
- Read `.agents/skills/angular-architecture/SKILL.md` for detailed architecture decisions.

### General constraints
- Do not modify application architecture, add dependencies, or introduce UI/i18n libraries without authorization.
- Do not edit generated output in `dist/` or installed packages in `node_modules/`.
- Reuse existing code and project conventions; do not create speculative folders or abstractions.
- Do not make HTTP requests from components/pages or put domain logic in templates.
- Handle loading, empty, and error states explicitly; never hide failures behind silent fallbacks.
- Do not use `any` without a documented, necessary reason; do not add secrets to frontend code.
- Use English for code, identifiers, filenames, and translation keys; use kebab-case for paths.
- New components, services, interfaces, and guards use explicit suffixes such as `.component.ts`, `.service.ts`, `.interface.ts`, and `.guard.ts`. Preserve existing generated filenames unless a scoped change requires renaming.
- Keep component HTML, CSS, and TypeScript in separate files.

### Skills
- Skills live in `.agents/skills/<skill-name>/SKILL.md`.
- Before implementation, inspect the task and existing code, then read every applicable skill; combine relevant skills when needed.
- Select skills by responsibility: architecture, components, pages, services, interfaces, routing, state, environments, forms, PrimeNG, i18n, testing, or security.
- If an instruction conflicts with the codebase or another skill, identify the conflict and ask before making consequential architectural changes.

### Quality checklist
- Preserve existing behavior and keep changes within the requested scope.
- Use strict types, accessible UI, and explicit error and empty states.
- Keep translations synchronized when translation files exist.
- Run `npm run build` and relevant tests (`npm test`) from `frontend/`; report unavailable checks and unresolved issues.
- Keep `.github/workflows/frontend.yml` aligned with Angular's production output when build configuration changes.

## Backend

Estas reglas se aplican a `backend/`, donde se desarrollará la API REST de New Revolution League.

**Stack previsto:** C#, .NET y ASP.NET Core Web API, con Entity Framework Core para persistencia y Mapster para mapeos. Antes de cambiar código, comprueba los proyectos, las referencias y la configuración existentes para identificar el framework objetivo, las versiones de paquetes, el proveedor y el nombre del `DbContext`. Si aún no hay proyecto, no des por decidido ninguno de esos detalles ni confundas el SDK instalado con el framework objetivo.

### Estructura del backend

```text
backend/
├── Common/                      # Código realmente compartido
├── Controllers/                 # Capa HTTP
├── Documentation/               # Decisiones y documentación técnica
├── Features/
│   └── FeatureX/
│       ├── Commands/            # Operaciones internas de escritura
│       ├── Dtos/                # Contratos de salida
│       ├── Requests/            # Entradas, filtros y parámetros de la API
│       └── FeatureXService.cs
├── Infrastructure/             # Configuración técnica e integraciones
├── Models/
│   ├── Entities/
│   ├── Enums/
│   └── ApplicationDbContext.cs  # Usa el nombre real del contexto
├── Program.cs
└── appsettings.json
```

Aplica Clean Architecture de forma pragmática y por funcionalidades, dentro de un solo proyecto de API: controladores para HTTP, servicios para casos de uso y reglas, e infraestructura para detalles técnicos. Crea carpetas cuando tengan contenido; no separes las capas en proyectos ni introduzcas MediatR, CQRS completo o repositorios genéricos por defecto.

### Antes y después de un cambio

- Lee el código y las skills pertinentes antes de editar. Reutiliza lo existente y aplica SOLID, Clean Code, DRY, KISS y YAGNI sin añadir abstracciones o dependencias sin una necesidad demostrada. Usa DI y operaciones asíncronas para E/S.
- Haz el cambio mínimo. No inventes reglas de negocio, elimines funcionalidades ni rompas contratos públicos sin autorización. Si una decisión entra en conflicto con el código existente, señala el conflicto antes de hacer cambios incompatibles.
- Mantén la documentación técnica al día. Cuando cambies código, compila la solución o proyecto real e informa de fallos o bloqueos; si el proyecto aún no existe, no des la compilación por realizada.

### Skills del backend

| Si la tarea afecta a… | Consulta |
|---|---|
| Estructura, límites y dependencias | [backend-architecture](.agents/skills/backend-architecture/SKILL.md) |
| Casos de uso, servicios y contratos | [backend-features](.agents/skills/backend-features/SKILL.md) |
| Endpoints, REST y OpenAPI | [backend-controllers](.agents/skills/backend-controllers/SKILL.md) |
| Consultas, modelo y migraciones | [backend-entity-framework](.agents/skills/backend-entity-framework/SKILL.md) |
| Conversión de objetos y proyecciones | [backend-mapster](.agents/skills/backend-mapster/SKILL.md) |
| Validación, errores y logging | [backend-validation](.agents/skills/backend-validation/SKILL.md) |
| Permisos, secretos y configuración | [backend-security](.agents/skills/backend-security/SKILL.md) |

Para un CRUD nuevo, toma [MemberController](backend/Controllers/MemberController.cs) y [MemberService](backend/Features/Members/MemberService.cs) como referencia de estructura y firmas. Usa nombres de controladores en singular y `[Route("[controller]")]` para el prefijo HTTP. Las skills indican qué comportamiento no se debe trasladar automáticamente.
