# Gestor de tareas

[![hexlet-check](https://github.com/jagdevsec/fullstack-javascript-project-141/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/jagdevsec/fullstack-javascript-project-141/actions)

En la práctica aprenderás sobre diseño de bases de datos, PaaS, monitoreo de errores, Vite, ORM, el framework Fastify, plantillas y Tailwind CSS.

Proyecto de aprendizaje de Códica: https://app.codica.la/programs/fullstack-javascript
Así debería funcionar: https://files.hexlet.app/a/s44d43

**Demo:** https://fullstack-javascript-project-141-saxq.onrender.com/

## Stack

- JavaScript, Node.js
- Fastify, Eta, Tailwind CSS, Vite
- Drizzle ORM, PostgreSQL (PGlite en local)
- Render (despliegue con Docker)

## Instalación

```bash
git clone https://github.com/jagdevsec/fullstack-javascript-project-141.git
cd fullstack-javascript-project-141
cp .env.example .env
make setup
```

Variables de entorno:

- `SESSION_KEY`: clave de sesión (64 caracteres hexadecimales). Se genera con
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `DATABASE_URL`: cadena de conexión a PostgreSQL. Si no está definida, se usa PGlite en `.pglite/`.
- `SENTRY_DSN`: DSN del proyecto en [Sentry](https://sentry.io). Los errores no controlados del servidor se envían allí. Si no está definida, el recolector no se activa.

## Uso

```bash
make start   # servidor en http://localhost:3000
make lint
make test
```

---

<details>
<summary>Pruebas automáticas de Códica</summary>

Las pruebas se ejecutan en cada commit. El archivo `.github/workflows/hexlet-check.yml` es el responsable de ejecutarlas: no lo elimine ni lo renombre, y no cambie el nombre del repositorio.

</details>

## Acerca de Códica

[Códica](https://app.codica.la/) es una escuela de programación: programas de aprendizaje propios con práctica, apoyo de mentores y proyectos reales que quedan en su currículum. Este repositorio es uno de esos proyectos.
