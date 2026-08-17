# Inventory Service

Sistema de reservas con Spring Boot + Angular. Autenticación JWT, roles (ADMIN/USER), aprobación/rechazo de reservas y Dockerización.

## Características

- 🔐 Auth JWT con roles (ADMIN/USER)
- 📋 CRUD de reservas (crear, listar, cancelar, aprobar, rechazar, eliminar)
- 🐳 Docker + Docker Compose (3 servicios)
- 🎨 Frontend Angular 22 + Tailwind CSS

## Tecnologías

| Capa | Tecnología | Versión |
|------|------------|---------|
| Backend | Spring Boot | 4.0.6 |
| Lenguaje | Java | 17 |
| ORM | Spring Data JPA | — |
| DB | PostgreSQL | 16 |
| Seguridad | Spring Security + JWT (jjwt) | 0.13.0 |
| Frontend | Angular | 22.1.0 |
| Estilos | Tailwind CSS | 4.1.12 |
| Container | Docker | Multi-stage |

## Quick Start

### Usar `./run.sh` (Docker)

```bash
chmod +x run.sh
./run.sh start       # Iniciar: frontend(80), backend(8081), postgres(5433)
./run.sh stop        # Detener servicios
./run.sh logs        # Ver logs en tiempo real
./run.sh rebuild     # Reconstruir imágenes
./run.sh status      # Ver estado de contenedores
```

### Ejecución local (sin Docker)

```bash
# Backend
cd inventory-service
./mvnw spring-boot:run     # http://localhost:8081

# Frontend
cd inventory-service-frontend/frontend-reservacion
npm install
npm start                  # http://localhost:4200
```

## Rutas de la API

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| POST | `/api/auth/register` | Registro de usuario | Público |
| POST | `/api/auth/login` | Login + JWT | Público |
| GET | `/api/reservations` | Listar todas las reservas | ADMIN |
| GET | `/api/reservations/me` | Listar mis reservas | Authenticated |
| GET | `/api/reservations/{id}` | Obtener reserva por ID | Authenticated |
| POST | `/api/reservations` | Crear nueva reserva | Authenticated |
| PATCH | `/api/reservations/{id}/cancel` | Cancelar reserva | Owner/Admin |
| PATCH | `/api/reservations/{id}/confirm` | Confirmar (PENDING→CONFIRMED) | ADMIN |
| PATCH | `/api/reservations/{id}/reject` | Rechazar (PENDING→CANCELLED) | ADMIN |
| DELETE | `/api/reservations/{id}` | Eliminar definitivamente | Owner/Admin |
| GET | `/api/test/hello` | Verificar JWT | Authenticated |

## Credenciales Admin

- **Email**: `admin@admin`
- **Password**: `admin`
- Creado automáticamente por `DataInitializer` al iniciar la app

## Workflow de aprobación de reservas

1. **Usuario** crea una reserva → status `PENDING` (ámbar)
2. **Usuario** intenta listar todas → `403 Forbidden` (solo ADMIN)
3. **Admin** ve todas las reservas → puede `confirmar` (verde) o `rechazar` (rojo)
4. **Usuario** ve el estado actualizado en tiempo real

Admin verifica:
- Nombre, email y fecha de creación del usuario que hizo la reserva
- Área, fecha/hora, notas y status actual

## Base de datos

| Servicio | Valor |
|----------|-------|
| Host | localhost:5433 → contenedor postgres:5432 |
| DB | reservacion |
| User | Tu User |
| Password | Tu Password |

> **Cleanup dev**: correr `inventory-service/src/main/resources/cleanup-data.sql` contra la base de datos para borrar todas las reservas y usuarios (excepto admin).

## Configuración de puertos

| Servicio | Puerto | Notas |
|----------|--------|-------|
| Frontend | 80 (Docker) / 4200 (dev) | nginx (Docker) o `ng serve` |
| Backend | 8081 | `server.port=${SERVER_PORT:8081}` |
| PostgreSQL | 5433 | docker-compose mapea 5433→5432 |

## Frontend (Angular)

- **Auth**: login, register, logout con persistencia en `localStorage`
- **Interceptor JWT**: agrega `Authorization: Bearer` a todas las requests
- **SweetAlert2**: diálogos de confirmación y notificaciones
- **Tabs**: Dashboard (admin), Mis reservas, Reservas canceladas
- **Tests**: `npm test` (Vitest)

## Estructura del proyecto

```
spring boot/
├── docker-compose.yml          # Orquesta postgres + backend + frontend
├── run.sh                      # Script: start|stop|logs|rebuild|restart|status
├── README.md                   # Este archivo
├── inventory-service/          # Backend (Spring Boot)
│   ├── pom.xml
│   ├── Dockerfile              # Build multi-stage (Maven → JRE Alpine)
│   ├── .env                    # Variables sensibles (IGNORADO)
│   ├── cleanup-data.sql        # Script para limpiar DB en dev
│   └── src/main/java/com/shop/inventory/
│       ├── config/             # SecurityConfig, JwtFilter, WebConfig
│       ├── controller/         # AuthController, ReservationController, TestController
│       ├── service/            # ReservationService, UserService
│       ├── model/              # User, Reservation, Rol, ReservationStatus
│       ├── repository/         # UserRepository, ReservationRepository
│       ├── dto/                # LoginRequest, RegistRequest, ReservationRequest
│       └── exception/          # BusinessRulesException, GlobalExceptionHandler
└── inventory-service-frontend/
    └── frontend-reservacion/   # Frontend (Angular 22 + Tailwind)
        ├── Dockerfile          # Multi-stage (node → nginx:alpine)
        ├── nginx.conf          # Reverse proxy /api/ → backend:8081
        └── src/app/
            ├── app.ts/html/css # Dashboard con conditional rendering
            ├── auth.service.ts # Login/register/session
            ├── auth.interceptor.ts # JWT interceptor
            ├── reservation.service.ts # CRUD + approve/reject/delete
            ├── user.service.ts # Listado de usuarios (admin)
            └── models.ts       # Interfaces TS
```
