# ViajaFácil ✈️

Aplicación web para **planificar viajes**: los viajeros arman itinerarios con destinos y presupuesto, y el administrador carga destinos y recomendaciones.

- 🌐 Frontend (Vercel): https://t3-react-henna.vercel.app
- ⚙️ Backend (Render): https://t3-react-x2r3.onrender.com

> El backend está en el plan gratuito de Render: si lleva un rato sin uso, la primera petición puede tardar hasta un minuto en responder.

---

## 1. Descripción

ViajaFácil es una aplicación web de tipo **PERN** (PostgreSQL, Express, React y Node.js) pensada para ayudar a las personas a organizar sus viajes en un solo lugar: elegir un destino, calcular cuánto cuesta y armar el itinerario.

La aplicación maneja **dos roles**:

| Rol | Nombre en la interfaz | Qué hace |
|-----|-----------------------|----------|
| `cliente` | Viajero | Explora destinos, define su presupuesto y planea su viaje. |
| `administrador` | Administrador | Gestiona los destinos y las recomendaciones que ven los viajeros. |

Proyecto desarrollado como trabajo de la formación **Tecnología en Análisis y Desarrollo de Software** (tema libre).

---

## 2. Características principales

**Autenticación y seguridad**
- Registro e inicio de sesión con correo y contraseña, con dos roles (Viajero y Administrador).
- Contraseñas cifradas con **bcrypt** (12 rondas); nunca se guardan en texto plano.
- Sesión con **JWT** (vence a las 8 horas). El frontend valida el token con el backend cada vez que se abre la página.
- El registro de administradores exige un **código secreto** (`ADMIN_REGISTRATION_CODE`), para que nadie se haga administrador por su cuenta.
- Mensaje genérico "Correo o contraseña incorrectos" para no revelar si un correo existe.
- Limitación de intentos (**rate limit**) en las rutas de autenticación.
- Rutas protegidas por rol en el backend (`authRequired` y `requireRole`) y en el frontend.

**Experiencia de usuario**
- Página de inicio con barra de navegación fija, portada con foto, destinos destacados y sección "¿Cómo funciona?".
- Formularios de registro, inicio de sesión y recuperación de cuenta con validación en tiempo real (correo válido, contraseña mínima, campos en rojo cuando faltan caracteres).
- Selector de rol en el login y mensaje de éxito al crear la cuenta.
- Panel del **administrador** y panel del **viajero**.
- Diseño responsive (celular, tableta y escritorio) con **Material UI**.
- Accesibilidad cuidada: encabezados en orden, contraste de colores y landmarks (`header`, `nav`, `main`, `footer`).

**Estado actual**
- El login y el registro están conectados al backend y a la base de datos.
- Los paneles de administrador y viajero usan datos de ejemplo por ahora; la conexión de destinos e itinerarios a la base de datos es el siguiente paso.

---

## 3. Interfaz gráfica

> Agrega aquí tus capturas de pantalla. Guárdalas en una carpeta `docs/` o `screenshots/` y enlázalas así: `![Texto](docs/inicio.png)`.

| Pantalla | Captura |
|----------|---------|
| Página de inicio | `![Inicio](docs/inicio.png)` |
| Iniciar sesión | `![Login](docs/login.png)` |
| Crear cuenta | `![Registro](docs/registro.png)` |
| Recuperar cuenta | `![Recuperar](docs/recuperar.png)` |
| Panel del viajero | `![Viajero](docs/cliente.png)` |
| Panel del administrador | `![Administrador](docs/admin.png)` |

**Rutas de la aplicación**

| Ruta | Pantalla | Acceso |
|------|----------|--------|
| `/` | Página de inicio | Público |
| `/login` | Iniciar sesión | Público |
| `/registro` | Crear cuenta | Público |
| `/recuperar` | Recuperar cuenta | Público |
| `/cliente` | Panel del viajero | Solo rol `cliente` |
| `/admin` | Panel del administrador | Solo rol `administrador` |

---

## 4. Arquitectura del proyecto

Arquitectura **cliente-servidor** en dos partes independientes dentro del mismo repositorio:

```
Navegador  ──►  Frontend (React + Vite)  ──►  API REST (Node + Express)  ──►  PostgreSQL (Neon)
              Vercel                         Render                           Neon
```

### Tecnologías

| Capa | Tecnologías |
|------|-------------|
| Frontend | React 19, Vite, Material UI, React Router |
| Backend | Node.js, Express 4, `pg`, `bcryptjs`, `jsonwebtoken`, `express-rate-limit`, `cors`, `dotenv` |
| Base de datos | PostgreSQL en Neon |
| Despliegue | Vercel (frontend) y Render (backend) |

### Estructura de carpetas

```
t3_react/
├── frontend/
│   ├── public/                      # favicon e imágenes de los destinos
│   └── src/
│       ├── App.jsx                  # rutas, sesión y tema
│       ├── main.jsx
│       ├── shared/
│       │   └── api.js               # cliente de la API (fetch)
│       └── feature/
│           ├── auth/components/     # login, SignUp, RecuperaCuenta, brand
│           ├── landing/components/  # Home, Navbar, footer
│           ├── dashboard1/          # panel del administrador
│           └── dashboard2/          # panel del viajero
└── backend/
    ├── schema.sql                   # tabla users
    └── src/
        ├── server.js                # arranque, CORS, rutas
        ├── db.js                    # conexión a Neon
        ├── initDb.js                # crea las tablas
        ├── middleware/auth.js       # authRequired, requireRole
        └── routes/
            ├── auth.js              # registro, login, perfil
            └── admin.js             # rutas solo para administradores
```

### Base de datos

Tabla `users`:

| Campo | Tipo | Notas |
|-------|------|-------|
| `id` | SERIAL | Llave primaria |
| `first_name`, `last_name` | TEXT | Nombre y apellido |
| `email` | TEXT | Único |
| `password_hash` | TEXT | Contraseña cifrada con bcrypt |
| `role` | TEXT | `cliente` (por defecto) o `administrador` |
| `created_at` | TIMESTAMPTZ | Fecha de creación |

### API REST

| Método | Ruta | Descripción | Acceso |
|--------|------|-------------|--------|
| GET | `/api/health` | Comprueba que el servidor responde | Público |
| POST | `/api/auth/register` | Crea una cuenta | Público |
| POST | `/api/auth/login` | Inicia sesión y devuelve el token | Público |
| GET | `/api/auth/me` | Datos del usuario con sesión activa | Con token |
| GET | `/api/admin/users` | Lista de usuarios | Solo administrador |

### Variables de entorno

**Backend** (`backend/.env`):

| Variable | Para qué sirve |
|----------|----------------|
| `PORT` | Puerto del servidor (por defecto 3000) |
| `DATABASE_URL` | Cadena de conexión de Neon (`?sslmode=require`) |
| `JWT_SECRET` | Cadena aleatoria larga para firmar los tokens |
| `CLIENT_URL` | URL(s) del frontend permitidas por CORS, separadas por coma |
| `ADMIN_REGISTRATION_CODE` | Código secreto para crear administradores |

**Frontend** (`frontend/.env`):

| Variable | Para qué sirve |
|----------|----------------|
| `VITE_API_URL` | URL del backend, sin `/` al final |

> ⚠️ Nunca subas archivos `.env` con valores reales a GitHub. Usa `.env.example` con valores de ejemplo.

### Cómo ejecutarlo en local

Requisitos: Node.js 18 o superior y una base de datos en [Neon](https://neon.tech).

**1. Backend**
```bash
cd backend
npm install
cp .env.example .env     # y rellena los valores
npm run db:init          # crea la tabla users
npm run dev              # http://localhost:3000
```

**2. Frontend**
```bash
cd frontend
npm install
# crea frontend/.env con: VITE_API_URL=http://localhost:3000
npm run dev              # http://localhost:5173
```

---

## 5. Datos importantes del autor

| | |
|---|---|
| **Nombre** | Luna Aguas Mejía |
| **Programa** | Tecnología en Análisis y Desarrollo de Software |
| **Ficha** | 3494620 |
| **Correo** | _tu-correo@ejemplo.com_ |
| **GitHub** | _https://github.com/tu-usuario_ |
| **Proyecto** | ViajaFácil (tema libre) |
| **Año** | 2026 |

---

## Licencia

Proyecto académico con fines educativos.