# Interview-wizz-life

API REST para gestión de tareas, desarrollada con **NestJS**, **TypeORM** y **PostgreSQL**.

## Tecnologías

- **NestJS 10** — Framework backend
- **TypeORM** — ORM con PostgreSQL
- **Passport + JWT** — Autenticación basada en tokens
- **class-validator** — Validación de DTOs
- **bcryptjs** — Hash de contraseñas
- **Docker** — Contenedorización

## Decisiones técnicas

| Decisión | Justificación |
|---|---|
| **NestJS** | Arquitectura modular, inyección de dependencias, ideal para APIs empresariales |
| **UUID como PK** | Evita IDs predecibles, mejor para APIs públicas |
| **JWT con Passport** | Estándar de la industria, stateless, integración nativa con NestJS |
| **synchronize: true** | Simplifica desarrollo; en producción se recomiendan migraciones |
| **QueryBuilder para listado** | Permite filtros, búsqueda, paginación y ordenamiento dinámicos |
| **Multi-stage Dockerfile** | Imagen final liviana, solo dependencias de producción |
| **Cada usuario solo ve sus tareas** | Aislamiento de datos por usuario autenticado |
| **Seeders** | Implementé servicios para llenar datos maestros como usuarios y comprobar el buen funcionamiento de DDBB |
## Modelo de base de datos

```
┌──────────────────────┐       ┌──────────────────────────┐
│       users          │       │         tasks            │
├──────────────────────┤       ├──────────────────────────┤
│ id         UUID  PK  │◄──┐   │ id          UUID  PK     │
│ name       VARCHAR   │   │   │ title       VARCHAR      │
│ email      VARCHAR U │   │   │ description TEXT NULL     │
│ password   VARCHAR   │   └───│ user_id     UUID  FK     │
│ created_at TIMESTAMP │       │ status      ENUM         │
│ updated_at TIMESTAMP │       │ due_date    TIMESTAMP    │
└──────────────────────┘       │ created_at  TIMESTAMP    │
                               │ updated_at  TIMESTAMP    │
                               └──────────────────────────┘
```

**Relación:** Un usuario tiene muchas tareas (`OneToMany`). Cascade delete activo.

**Enum `status`:** `pending` | `in_progress` | `completed`

## Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/signup/` | No | Registrar usuario |
| POST | `/signin/` | No | Iniciar sesión (retorna JWT) |
| GET | `/tasks/` | Sí | Listar tareas (filtros, paginación, orden) |
| POST | `/tasks/` | Sí | Crear tarea |
| GET | `/tasks/:id/` | Sí | Detalle de una tarea |
| PATCH | `/tasks/:id/` | Sí | Actualizar tarea |
| DELETE | `/tasks/:id/` | Sí | Eliminar tarea |

### Autenticación

Enviar el token en el header:
```
Authorization: Bearer <token>
```
## Ejecución local (sin Docker)

### Requisitos previos

- Node.js >= 18
- PostgreSQL >= 14

### Pasos

```bash
# 1. Clonar repositorio
git clone https://github.com/Neuxsteel/Interview-wizz-life.git
cd Interview-wizz-life

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
touch .env
# Editar .env con tus credenciales de PostgreSQL
      DB_HOST: db
      DB_PORT: 5432
      DB_USERNAME: postgres
      DB_PASSWORD: postgres
      DB_NAME: task_manager
      JWT_SECRET: wizz-life-secret
      PORT: 3000
      RUN_SEEDERS: 'true'

# 4. Iniciar en modo desarrollo
npm run start:dev
```

El servidor estará disponible en `http://localhost:3000`.

## Ejecución con Docker

```bash
# Levantar todo (API + PostgreSQL)
docker compose up --build

# En background
docker compose up --build -d
```

La API quedará en `http://localhost:3000` y PostgreSQL en el puerto `5432`.
