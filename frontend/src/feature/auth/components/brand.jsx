import { Box, Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import ExploreIcon from "@mui/icons-material/Explore";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

// Logo / nombre de la app que aparece arriba de los formularios.
// El logo y el enlace "Volver al inicio" llevan a la página principal.
export default function Brand() {
  return (
    <Box sx={{ mt: 6, display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
      <Box
        component={RouterLink}
        to="/"
        aria-label="Ir a la página de inicio"
        sx={{ display: "flex", alignItems: "center", gap: 1, textDecoration: "none" }}
      >
        <ExploreIcon color="primary" fontSize="large" />
        <Typography variant="h5" component="div" fontWeight={700} color="primary">
          ViajaFácil
        </Typography>
      </Box>

      <Link
        component={RouterLink}
        to="/"
        variant="body2"
        sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}
      >
        <ArrowBackIcon fontSize="small" />
        Volver al inicio
      </Link>
    </Box>
  );
}