-- Tabla de usuarios para ViajaFácil (PostgreSQL / Neon)
-- Roles permitidos: 'cliente' (viajero) y 'administrador'

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  first_name    VARCHAR(80)  NOT NULL,
  last_name     VARCHAR(80)  NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'cliente'
                CHECK (role IN ('cliente', 'administrador')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
