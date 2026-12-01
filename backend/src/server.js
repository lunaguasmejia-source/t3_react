import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";

/* ---- Revisión de variables de entorno: si falta algo, avisa claro y no arranca ---- */
for (const name of ["DATABASE_URL", "JWT_SECRET"]) {
  if (!process.env[name]) {
    console.error(`✘ Falta la variable ${name} en el archivo .env`);
    process.exit(1);
  }
}
if (process.env.JWT_SECRET.startsWith("cambia-") || process.env.JWT_SECRET.length < 32) {
  console.error("✘ JWT_SECRET debe ser una cadena larga y aleatoria (mínimo 32 caracteres), no el valor de ejemplo.");
  console.error("  Genera una con: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"");
  process.exit(1);
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // necesario detrás del proxy de Render/otros hosts para ver la IP real

/* ---- CORS: solo el frontend permitido puede llamar a la API ---- */
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Sin "origin" = herramientas como curl o Postman
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      const err = new Error("Origen no permitido por CORS");
      err.status = 403;
      callback(err);
    },
  })
);

app.use(express.json({ limit: "10kb" }));

/* ---- Rutas ---- */
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false, error: "Sin conexión a la base de datos" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada" }));

/* ---- Manejo de errores (siempre responde JSON y no filtra detalles internos) ---- */
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido" });
  }
  const status = err.status && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? "Error interno del servidor" : err.message });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`✔ API de ViajaFácil escuchando en el puerto ${port}`);
});
