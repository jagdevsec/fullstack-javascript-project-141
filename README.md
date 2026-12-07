# Gestor de tareas

[![hexlet-check](https://github.com/jagdevsec/fullstack-javascript-project-141/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/jagdevsec/fullstack-javascript-project-141/actions)
[![CI](https://github.com/jagdevsec/fullstack-javascript-project-141/actions/workflows/ci.yml/badge.svg)](https://github.com/jagdevsec/fullstack-javascript-project-141/actions/workflows/ci.yml)

Aplicación web para organizar el trabajo de un equipo, al estilo de Redmine o Jira en pequeño: cada tarea tiene un estado, un autor, un ejecutor y etiquetas, y la lista se puede filtrar por cualquiera de ellos. Se renderiza en el servidor con Fastify y guarda los datos en PostgreSQL.

**Demo:** https://fullstack-javascript-project-141-saxq.onrender.com/

> La demo corre en el plan gratuito de Render: si lleva un rato sin visitas, la primera carga tarda entre 30 y 60 segundos.

![Lista de tareas con el formulario de filtro](docs/screenshots/tasks.png)

## Funcionalidades

- **Usuarios:** registro, inicio y cierre de sesión. Cada persona solo puede editar o eliminar su propia cuenta.
- **Tareas:** crear, ver, editar y eliminar. Solo el autor puede eliminar una tarea.
- **Estados y etiquetas:** catálogos editables. Una tarea tiene un estado y cualquier número de etiquetas.
- **Filtro:** por estado, ejecutor, etiqueta y «solo mis tareas», combinables entre sí.
- **Integridad de datos:** las claves foráneas impiden eliminar un usuario, un estado o una etiqueta que esté en uso en alguna tarea.
- **Interfaz en español**, con los textos en i18next y el inglés como idioma de respaldo.
- **Seguimiento de errores** en producción con Sentry.

| Tarea | Formulario |
| --- | --- |
| ![Página de una tarea](docs/screenshots/task.png) | ![Formulario para crear una tarea](docs/screenshots/task-form.png) |

| Filtro por etiqueta | Usuarios |
| --- | --- |
| ![Lista filtrada por etiqueta](docs/screenshots/tasks-filter.png) | ![Lista de usuarios](docs/screenshots/users.png) |

## Stack

| Área | Tecnologías |
| --- | --- |
| Servidor | Node.js, [Fastify 5](https://fastify.dev/), `@fastify/passport`, `@fastify/secure-session` |
| Datos | [Drizzle ORM](https://orm.drizzle.team/), PostgreSQL en producción, [PGlite](https://pglite.dev/) en local y en las pruebas |
| Vistas | Plantillas [Eta](https://eta.js.org/), [Tailwind CSS](https://tailwindcss.com/) compilado con [Vite](https://vite.dev/) |
| Calidad | Jest, oxlint, oxfmt, GitHub Actions |
| Operación | Docker, [Render](https://render.com/), [Sentry](https://sentry.io/) |

## Cómo está hecho

- **Sin instalar una base de datos.** Si no existe `DATABASE_URL`, la aplicación usa PGlite (PostgreSQL embebido) en `.pglite/`. Las pruebas lo usan en memoria, así que corren con el mismo dialecto SQL que producción y no necesitan ningún servicio externo.
- **Esquema y migraciones con Drizzle.** Las tablas están en `server/db/schema.js` y las migraciones en `drizzle/`. La relación entre tareas y etiquetas es de muchos a muchos, con una tabla intermedia de clave compuesta.
- **Consultas separadas de las rutas.** `server/lib/` contiene el acceso a datos (uniones, filtro, transacciones al crear y actualizar tareas con sus etiquetas) y `server/routes/` valida la entrada, comprueba permisos y responde.
- **Rutas con nombre.** Las plantillas y las redirecciones generan las URL a partir del nombre de la ruta, sin escribirlas a mano.
- **Sesión en una cookie cifrada**, sin almacenamiento de sesiones en el servidor.

```text
server/
  db/        esquema, conexión y migraciones
  lib/       consultas, permisos y seguimiento de errores
  routes/    usuarios, sesión, estados, etiquetas y tareas
  views/     plantillas Eta (layout, formularios, listas)
  locales/   textos en español e inglés
__tests__/   pruebas de integración con Jest
drizzle/     migraciones SQL
```

## Instalación

Requisitos: Node.js 24 o superior, npm y make.

```bash
git clone https://github.com/jagdevsec/fullstack-javascript-project-141.git
cd fullstack-javascript-project-141
make setup
```

`make setup` crea `.env` a partir de `.env.example`, instala las dependencias, compila los estilos y aplica las migraciones.

### Variables de entorno

| Variable | Descripción |
| --- | --- |
| `SESSION_KEY` | Clave de la sesión, 64 caracteres hexadecimales. Se genera con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL. Opcional: sin ella se usa PGlite en `.pglite/`. |
| `SENTRY_DSN` | DSN del proyecto en Sentry. Opcional: sin ella el seguimiento de errores no se activa. |

## Uso

```bash
make start       # servidor en http://localhost:3000, con recarga al guardar
make test        # pruebas de integración
make lint        # oxlint + oxfmt
make db-generate # genera una migración después de cambiar el esquema
make db-migrate  # aplica las migraciones pendientes
```

## Despliegue

El repositorio incluye un `Dockerfile` que compila los estilos y, al arrancar, aplica las migraciones antes de iniciar el servidor. En Render se despliega como servicio web con Docker y una base de datos PostgreSQL, con las variables `DATABASE_URL`, `SESSION_KEY`, `FASTIFY_ADDRESS=0.0.0.0` y, de forma opcional, `SENTRY_DSN`.

---

<details>
<summary>Pruebas automáticas de Códica</summary>

Las pruebas se ejecutan en cada commit. El archivo `.github/workflows/hexlet-check.yml` es el responsable de ejecutarlas: no lo elimine ni lo renombre, y no cambie el nombre del repositorio.

</details>

## Acerca de Códica

Este repositorio es el proyecto final del programa [Desarrollo Fullstack con JavaScript](https://app.codica.la/programs/fullstack-javascript) de [Códica](https://app.codica.la/), una escuela de programación con práctica, apoyo de mentores y proyectos reales.
