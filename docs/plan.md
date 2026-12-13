# Plan del proyecto: plataforma para academias de música

Dec 13, 2026 · @Sebastian

## Visión y objetivos

Una plataforma web multi-academia donde cada academia de música gestiona sus cursos por instrumento, profesores, alumnos, clases (presenciales y online) y cobros. El alumno elige una academia, se inscribe a un curso y paga con los métodos que esa academia habilita.

**Nombre de trabajo:** a definir (ej. "Clave", "Compás", "AcademiaBeat").

El proyecto tiene dos objetivos a la vez:

1. **Producto:** resolver un problema real de academias chicas y medianas que hoy manejan inscripciones, horarios y cuotas en planillas y WhatsApp.
2. **Portfolio:** demostrar, para tu búsqueda laboral, que sabés diseñar y construir un SaaS completo: multi-tenancy, roles y permisos, pagos, testing, CI/CD y despliegue. Es lo que más se pide en entrevistas junior/semi-senior.

**Criterio de éxito del MVP:** una academia de prueba puede cargar cursos y profesores, un alumno puede inscribirse y "pagar" (simulado), y el profesor ve su agenda y sus alumnos. Todo desplegado en una URL pública con datos de demo.

## Actores y roles

El sistema tiene cuatro roles. Un mismo usuario puede tener roles distintos en academias distintas (ej. profesor en una, alumno en otra), por eso el rol vive en la membresía, no en el usuario.

| Rol | Quién es | Qué puede hacer |
| --- | --- | --- |
| Admin de plataforma | Vos | Aprobar academias, ver métricas globales, soporte |
| Admin de academia | Dueño o encargado de la academia | Configurar la academia, crear cursos, invitar profesores, ver todos los pagos |
| Profesor | Docente de la academia | Ver su agenda y alumnos, cargar asistencia y recursos, registrar pagos si la academia lo permite |
| Alumno | Quien quiere aprender un instrumento | Buscar academias, inscribirse a cursos, ver sus clases, pagar cuotas |

**Concepto clave a aprender acá: RBAC multi-tenant.** Cada consulta a la base filtra por `academyId` y cada acción verifica el rol del usuario *en esa academia*. Si esto se hace bien desde el día 1, el resto escala.

## Alcance del MVP

El MVP cubre el ciclo completo inscripción → clase → cobro para una academia, con el pago simulado. Todo lo demás espera.

**Entra en el MVP:**

- Registro e inicio de sesión (email + contraseña y Google).
- Alta de academia con perfil público (nombre, dirección, instrumentos, métodos de pago habilitados).
- Catálogo de instrumentos y cursos por academia (nivel, modalidad presencial/online, cupo, precio mensual).
- Invitación de profesores por email y asignación a cursos.
- Buscador simple de academias por instrumento y zona.
- Inscripción del alumno a un curso.
- Horarios recurrentes (ej. martes 18 h) y generación de clases; link de videollamada para clases online.
- Asistencia cargada por el profesor.
- Cuotas mensuales generadas automáticamente, con estado pendiente / pagada / vencida.
- Pago simulado (botón "Pagar" que pasa por un proveedor falso) y registro manual de pagos en efectivo o transferencia.
- Panel por rol: admin (alumnos, cuotas, ingresos del mes), profesor (agenda, alumnos), alumno (mis clases, mis cuotas).
- Notificaciones por email: bienvenida, recordatorio de clase, cuota por vencer.

**Queda afuera del MVP (fases siguientes):** pagos reales con Mercado Pago, videollamada integrada, mensajería interna, subida de recursos (partituras, videos), evaluaciones de progreso, reseñas, promociones, app móvil, facturación electrónica AFIP/ARCA.

## Historias de usuario del MVP

Cada historia es una tarea candidata para el tablero (GitHub Projects) y para una sesión con Claude Code. Formato: *como \[rol\], quiero \[acción\] para \[beneficio\]*.

**Admin de academia**

- [ ] Como admin, quiero registrar mi academia con sus datos y métodos de pago para aparecer en el buscador.
- [ ] Como admin, quiero crear cursos por instrumento, nivel y modalidad para ofrecerlos a los alumnos.
- [ ] Como admin, quiero invitar profesores por email y asignarlos a cursos.
- [ ] Como admin, quiero definir horarios recurrentes de cada curso.
- [ ] Como admin, quiero ver cuotas pendientes y vencidas para saber a quién reclamar.
- [ ] Como admin, quiero registrar un pago en efectivo o transferencia.

**Profesor**

- [ ] Como profesor, quiero ver mi agenda semanal con presenciales y online.
- [ ] Como profesor, quiero ver la lista de alumnos de cada curso.
- [ ] Como profesor, quiero cargar la asistencia de cada clase.

**Alumno**

- [ ] Como alumno, quiero buscar academias por instrumento y zona.
- [ ] Como alumno, quiero inscribirme a un curso con cupo disponible.
- [ ] Como alumno, quiero ver mis próximas clases y el link si es online.
- [ ] Como alumno, quiero ver mis cuotas y pagarlas con un método que habilite la academia.

**Criterios de aceptación:** cada historia se escribe con 2 a 4 criterios verificables antes de pedirle código a Claude Code (ej. "no se puede inscribir si el cupo está lleno"). Esos criterios se convierten en tests.

## Modelo de datos inicial

Trece entidades cubren el MVP. Todas las tablas de negocio llevan `academyId` para aislar los datos de cada academia.

| Entidad | Campos principales | Relaciones |
| --- | --- | --- |
| User | id, nombre, email, imagen | Tiene muchas Membership |
| Academy | id, nombre, slug, dirección, ciudad, estado (pendiente/activa) | Tiene Membership, Course, PaymentMethodConfig |
| Membership | userId, academyId, rol (ADMIN/TEACHER/STUDENT) | Une User con Academy |
| Instrument | id, nombre (guitarra, piano, canto…) | Catálogo global |
| Course | academyId, instrumentId, título, nivel, modalidad, cupo, precioMensual | Tiene Schedule, Enrollment; profesores asignados |
| CourseTeacher | courseId, teacherMembershipId | Profesor ↔ curso |
| Schedule | courseId, díaSemana, horaInicio, duración, sala o link | Genera Lesson |
| Lesson | courseId, fechaHora, estado (programada/dictada/cancelada), meetingUrl | Tiene Attendance |
| Enrollment | courseId, studentMembershipId, estado, fechaAlta | Genera Invoice |
| Attendance | lessonId, enrollmentId, presente | — |
| Invoice (cuota) | enrollmentId, período (2027-03), monto, vencimiento, estado | Tiene Payment |
| Payment | invoiceId, monto, método, proveedor, externalId, estado, fecha | Registro de cada intento de pago |

Más `PaymentMethodConfig` (academyId, método, activo, credenciales cifradas) para guardar qué métodos ofrece cada academia.

**Decisiones de diseño:**

- Montos en enteros (centavos) para evitar errores de redondeo con decimales.
- `Invoice` y `Payment` separados: una cuota puede tener varios intentos de pago, y solo uno aprobado.
- Las clases (`Lesson`) se generan a partir del `Schedule` con un job semanal, así se pueden cancelar o reprogramar de a una.

## Stack y arquitectura

Un monolito modular en Next.js 16 con PostgreSQL: un solo repo, un solo deploy, y módulos con límites claros que después se pueden separar si hace falta.

| Capa | Elección | Por qué |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript | Front y API en un proyecto; Server Components y Server Actions. Ojo: en la v16 `middleware.ts` pasó a llamarse `proxy.ts` |
| UI | Tailwind CSS + shadcn/ui | Componentes accesibles que copiás a tu repo y modificás |
| Formularios y validación | React Hook Form + Zod | El mismo esquema Zod valida en el cliente y en el servidor |
| Base de datos | PostgreSQL gestionado (Neon o Supabase, plan gratis) | Relacional, ideal para cursos, cuotas y pagos |
| ORM | Prisma | Ya lo usaste; migraciones y tipos generados |
| Autenticación | Better Auth (con plugin de organizaciones) | Open source, guarda usuarios en tu Postgres y trae multi-tenancy. El equipo de Auth.js se unió a Better Auth |
| Emails | Resend + React Email | Plantillas en React, plan gratis generoso |
| Tareas programadas | Vercel Cron | Generar clases semanales y cuotas mensuales, marcar vencidas |
| Tests | Vitest (unitarios) + Playwright (end-to-end) | Estándar actual del ecosistema |
| CI/CD | GitHub Actions + Vercel | Lint, tipos y tests en cada PR; preview deploy por rama |
| Calidad | ESLint + Prettier + Husky | Formato consistente, útil también para Claude Code |

**Estructura de carpetas propuesta (por módulo de negocio):**

```
src/
  app/                 # rutas (público, (dashboard)/[academySlug]/...)
  modules/
    academies/         # actions, queries, schemas, components
    courses/
    scheduling/
    enrollments/
    billing/           # invoices, payments, PaymentProvider
  lib/                 # auth, db (Prisma), email, utils
  tests/
prisma/schema.prisma
```

**Regla de arquitectura:** las páginas no hablan con Prisma directo; llaman a funciones del módulo (`modules/courses/queries.ts`), que siempre reciben el `academyId` y validan permisos. Eso hace el código testeable y evita fugas de datos entre academias.

## Estrategia de pagos

Los pagos se diseñan detrás de una interfaz `PaymentProvider`, así el MVP usa un proveedor simulado y después se enchufa Mercado Pago sin tocar el resto del sistema (patrón Strategy / Adapter).

```ts
interface PaymentProvider {
  createCheckout(invoice: Invoice): Promise<{ checkoutUrl: string; externalId: string }>;
  handleWebhook(req: Request): Promise<{ externalId: string; status: 'approved' | 'rejected' | 'pending' }>;
}

// MVP: FakeProvider -> página interna que simula aprobar/rechazar
// Fase 3: MercadoPagoProvider -> Checkout Pro + webhooks
```

**Fase MVP (simulado):**

1. El alumno toca "Pagar" en una cuota pendiente.
2. Se crea un `Payment` en estado pendiente y se redirige a una página de checkout falsa.
3. Esa página llama a un webhook interno con "aprobado" o "rechazado", igual que haría Mercado Pago.
4. El webhook actualiza `Payment` e `Invoice`. El mismo flujo se testea con Playwright.

**Fase real:** cada academia habilita sus métodos (`PaymentMethodConfig`): efectivo, transferencia (con CBU/alias mostrado al alumno) y Mercado Pago. Para que el dinero vaya a la cuenta de cada academia, se usa el modelo de marketplace de Mercado Pago (cada academia vincula su cuenta por OAuth) y la plataforma puede cobrar una comisión.

**Conceptos a aprender:** idempotencia de webhooks (el mismo aviso puede llegar dos veces), verificación de firma, estados de una transacción, y nunca confiar en el monto que manda el cliente.

## Roadmap por fases

El MVP se puede tener desplegado en unas 8 a 10 semanas trabajando part-time, en sprints de una semana. Las semanas son estimadas y se ajustan al terminar la fase 0.

| Fase | Semanas | Entregable | Termina cuando… |
| --- | --- | --- | --- |
| 0. Fundaciones | 1 | Repo, Next.js + Prisma + Postgres, CI, deploy en Vercel, CLAUDE.md | Hay un "hola mundo" desplegado y el pipeline corre en verde |
| 1. Auth y academias | 2 | Registro/login, alta de academia, membresías y roles, invitación de profesores | Un admin crea su academia e invita a un profesor |
| 2. Cursos y horarios | 2 | Instrumentos, cursos, horarios recurrentes, generación de clases, agenda del profesor | El profesor ve su agenda semanal |
| 3. Inscripciones | 1 | Buscador de academias, inscripción con control de cupo, panel del alumno | Un alumno se inscribe y ve sus clases |
| 4. Cobros simulados | 2 | Cuotas mensuales, pago simulado, pago manual, panel de cobranza | Una cuota pasa de pendiente a pagada por los dos caminos |
| 5. Pulido y demo | 1 | Emails, asistencia, datos de demo (seed), README con capturas, tests e2e | Cualquier reclutador entra a la demo y la recorre en 5 minutos |
| 6. Pagos reales | 2 | Mercado Pago (sandbox primero), métodos por academia | Un pago de prueba en sandbox actualiza la cuota |
| 7. Valor agregado | — | Recursos y partituras, mensajería, progreso del alumno, reseñas, PWA | Según feedback de academias reales |

**Consejo para la búsqueda laboral:** al terminar la fase 5 ya tenés algo para mostrar. Sumá el link al CV y a LinkedIn en ese momento, no al final de todo.

## Cómo trabajar con Claude Code

Claude Code rinde mejor con un ciclo corto y repetido: una historia de usuario por sesión, plan antes de código, y tests que confirmen que funciona.

**El ciclo por cada historia:**

1. Abrí una rama (`feat/inscripcion-curso`) y una sesión nueva (`/clear` entre tareas para no arrastrar contexto).
2. Entrá en modo plan (Shift+Tab) y pasá la historia con sus criterios de aceptación. Pedile que lea los archivos relevantes y proponga un plan, sin escribir código.
3. Revisá el plan, preguntá el *por qué* de cada decisión y corregí lo que no te cierre.
4. Ejecutá por pasos chicos. Las partes que querés aprender (ej. la lógica de cupo o el webhook), escribilas vos y pedí revisión.
5. Que corra los checks: `npm run typecheck`, `npm run lint`, `npm test`. Sin checks en verde, la tarea no está terminada.
6. Revisá el diff, hacé commit con mensaje convencional (`feat: ...`) y abrí el PR.

**Configuración recomendada del repo:**

- `CLAUDE.md` en la raíz, corto (stack, comandos, reglas). Se genera con `/init` y se ajusta a mano.
- `docs/` con este plan, el modelo de datos y las decisiones (ADRs). Claude Code los lee cuando se lo pedís.
- Un hook que corra Prettier después de cada edición, y permisos que pidan confirmación antes de comandos como migraciones.
- Más adelante: una skill propia para "crear un módulo nuevo" y un subagente revisor de seguridad multi-tenant.

**Borrador de CLAUDE.md:**

```markdown
# Plataforma para academias de música
SaaS multi-academia: cursos por instrumento, clases presenciales/online, cuotas y pagos.

## Stack
Next.js 16 (App Router) + TypeScript, Prisma + PostgreSQL, Better Auth,
Tailwind + shadcn/ui, Zod, Vitest, Playwright.

## Comandos
- npm run dev | npm run typecheck | npm run lint | npm test | npm run e2e
- npx prisma migrate dev --name <nombre>  (pedir confirmación antes)

## Reglas
- Toda query de negocio filtra por academyId y valida el rol en esa academia.
- Las páginas no usan Prisma directo: usan src/modules/<modulo>/queries.ts y actions.ts.
- Validar toda entrada con Zod. Montos en centavos (Int).
- Pagos solo a través de la interfaz PaymentProvider.
- Una tarea termina con typecheck, lint y tests en verde.

## Forma de trabajo
- Soy desarrollador junior aprendiendo: explicá el porqué de cada decisión.
- Proponé un plan antes de editar y avanzá en pasos chicos.
```

## Decisiones abiertas y próximos pasos

Las dos primeras decisiones conviene cerrarlas antes de la fase 1; el resto puede esperar.

**Decisiones abiertas:**

- Nombre del proyecto y dominio.
- Cómo se da de alta una academia: autoregistro libre o con aprobación tuya.
- ¿Profesores independientes (sin academia) entran más adelante como una "academia de una persona"?
- Modelo de negocio futuro: suscripción mensual por academia, comisión por pago, o ambos.
- Base de datos gestionada: Neon o Supabase.

**Próximos pasos (esta semana):**

- [ ] Validar la idea con 2 o 3 academias o profesores conocidos: ¿cómo cobran hoy y qué les duele?
- [ ] Definir nombre y crear el repo en GitHub con un tablero de GitHub Projects.
- [ ] Pasar las historias de usuario del MVP al tablero, con criterios de aceptación.
- [ ] Dibujar wireframes de 5 pantallas: buscador, ficha de academia, panel admin, agenda del profesor, mis cuotas.
- [ ] Instalar Claude Code, crear el proyecto Next.js y correr `/init`; ajustar el CLAUDE.md con el borrador de arriba.
- [ ] Escribir el `schema.prisma` inicial a partir del modelo de datos (buen primer ejercicio para hacer vos y pedir revisión).

## Fuentes

- [Next.js blog (versiones y releases de seguridad)](https://nextjs.org/blog)
- [Comparativa de librerías de autenticación para Next.js 2026](https://makerkit.dev/blog/tutorials/better-auth-vs-clerk)
- [Claude Code: buenas prácticas](https://code.claude.com/docs/en/best-practices.md)
- [Claude Code: CLAUDE.md y memoria](https://code.claude.com/docs/en/memory.md)
- [Claude Code: hooks](https://code.claude.com/docs/en/hooks-guide.md)
- [Claude Code: skills](https://code.claude.com/docs/en/skills.md) y [subagentes](https://code.claude.com/docs/en/sub-agents.md)
