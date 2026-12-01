import "dotenv/config";
import pg from "pg";

// Pool de conexiones a Neon. La cadena de conexión viene del archivo .env
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (err) => {
  console.error("Error inesperado en la conexión a la base de datos:", err.message);
});
