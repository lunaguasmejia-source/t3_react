import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import rateLimit from "express-rate-limit";
import { pool } from "../db.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

const ROLES = ["cliente", "administrador"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 12;

// Hash falso: se compara cuando el correo no existe, para que el login tarde
// lo mismo exista o no el usuario (evita descubrir correos por el tiempo).
const DUMMY_HASH = bcrypt.hashSync("contrasena-falsa-para-igualar-tiempos", BCRYPT_ROUNDS);

// Limita los intentos por IP para frenar adivinadores de contraseñas.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Intenta de nuevo en unos minutos." },
});

const isString = (v) => typeof v === "string";

// Compara dos textos sin filtrar información por el tiempo de respuesta.
function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

// Solo estos datos salen hacia el frontend (nunca password_hash).
const publicUser = (row) => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
  role: row.role,
});

const signToken = (user) =>
  jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(user.id),
    expiresIn: "8h",
  });

/* ---------------------------- POST /register ---------------------------- */
router.post("/register", authLimiter, async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const role = body.role ?? "cliente";
    const firstName = isString(body.firstName) ? body.firstName.trim() : "";
    const lastName = isString(body.lastName) ? body.lastName.trim() : "";
    const email = isString(body.email) ? body.email.trim().toLowerCase() : "";
    const password = isString(body.password) ? body.password : "";

    const fields = {};
    if (!firstName || firstName.length > 80) fields.firstName = "Ingresa tu nombre (máximo 80 caracteres)";
    if (!lastName || lastName.length > 80) fields.lastName = "Ingresa tu apellido (máximo 80 caracteres)";
    if (!EMAIL_RE.test(email) || email.length > 255) fields.email = "Ingresa un correo válido";
    // bcrypt solo usa los primeros 72 bytes de la contraseña
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      fields.password = "La contraseña debe tener entre 8 y 72 caracteres";
    }
    if (!ROLES.includes(role)) fields.role = "Rol no válido";

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ error: "Revisa los datos ingresados", fields });
    }

    // Cualquiera puede ser cliente, pero para ser administrador hace falta el código secreto.
    if (role === "administrador") {
      const expected = process.env.ADMIN_REGISTRATION_CODE;
      if (!expected) {
        return res.status(403).json({ error: "El registro de administradores no está habilitado" });
      }
      if (!isString(body.adminCode) || !safeEqual(body.adminCode, expected)) {
        return res.status(403).json({
          error: "Código de administrador incorrecto",
          fields: { adminCode: "Código de administrador incorrecto" },
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const { rows } = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, first_name, last_name, email, role`,
      [firstName, lastName, email, passwordHash, role]
    );

    res.status(201).json({ user: publicUser(rows[0]) });
  } catch (err) {
    if (err.code === "23505") {
      // 23505 = violación de UNIQUE: el correo ya existe
      return res.status(409).json({
        error: "Ya existe una cuenta con ese correo",
        fields: { email: "Ya existe una cuenta con ese correo" },
      });
    }
    next(err);
  }
});

/* ------------------------------ POST /login ----------------------------- */
router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const email = isString(body.email) ? body.email.trim().toLowerCase() : "";
    const password = isString(body.password) ? body.password : "";
    const role = isString(body.role) ? body.role : null;

    if (!email || !password || password.length > 128) {
      return res.status(400).json({ error: "Ingresa tu correo y tu contraseña" });
    }

    const { rows } = await pool.query(
      `SELECT id, first_name, last_name, email, role, password_hash
       FROM users WHERE email = $1`,
      [email]
    );
    const user = rows[0];

    const passwordOk = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !passwordOk) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos" });
    }

    // Si en el login se eligió "Viajero" o "Administrador", debe coincidir con el rol real de la cuenta.
    if (role && role !== user.role) {
      return res.status(403).json({
        error: `Esta cuenta no es de ${role === "administrador" ? "administrador" : "viajero"}`,
      });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

/* -------------------------------- GET /me ------------------------------- */
// Devuelve el usuario dueño del token (sirve para comprobar que la sesión sigue vigente).
router.get("/me", authRequired, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, first_name, last_name, email, role FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!rows[0]) return res.status(401).json({ error: "Sesión inválida o vencida" });
    res.json({ user: publicUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

export default router;
