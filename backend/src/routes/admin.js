import { Router } from "express";
import { pool } from "../db.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = Router();

// Todo lo de este archivo exige sesión iniciada Y rol administrador.
router.use(authRequired, requireRole("administrador"));

// Lista de usuarios para la sección "Usuarios" del dashboard del administrador.
router.get("/users", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, first_name, last_name, email, role, created_at
       FROM users ORDER BY created_at DESC`
    );
    res.json({
      users: rows.map((r) => ({
        id: r.id,
        name: `${r.first_name} ${r.last_name}`,
        email: r.email,
        role: r.role,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
