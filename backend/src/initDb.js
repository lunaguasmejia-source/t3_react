import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { pool } from "./db.js";

// Crea las tablas en Neon ejecutando schema.sql. Se corre con: npm run db:init
const schemaPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../schema.sql");

try {
  const sql = await readFile(schemaPath, "utf8");
  await pool.query(sql);
  console.log("✔ Tablas creadas (o ya existían) en la base de datos.");
} catch (err) {
  console.error("✘ No se pudo inicializar la base de datos:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
