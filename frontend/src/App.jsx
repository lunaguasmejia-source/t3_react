import { forwardRef, useEffect, useState } from "react";
import {
  BrowserRouter,
  Link as RouterLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { Box, CircularProgress, CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

import Home from "./feature/landing/components/Home";
import Login from "./feature/auth/components/login";
import SignUp from "./feature/auth/components/SignUp";
import RecoverAccount from "./feature/auth/components/RecuperaCuenta";
import AdminDashboard from "./feature/dashboard1/admin";
import ClientDashboard from "./feature/dashboard2/client";
import { getMe } from "./shared/api";

// Hace que los botones y enlaces de MUI con href="/ruta" naveguen con
// react-router (sin recargar la página). Los enlaces tipo "#destinos" siguen
// funcionando como anclas normales.
const LinkBehavior = forwardRef(function LinkBehavior({ href, ...other }, ref) {
  if (typeof href === "string" && href.startsWith("/")) {
    return <RouterLink ref={ref} to={href} {...other} />;
  }
  return <a ref={ref} href={href} {...other} />;
});

const theme = createTheme({
  components: {
    MuiLink: { defaultProps: { component: LinkBehavior } },
    MuiButtonBase: { defaultProps: { LinkComponent: LinkBehavior } },
  },
});

const SESSION_KEY = "viajafacil_session"; // { token, user: { id, firstName, lastName, email, role } }

const readStoredSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

// Solo deja pasar si hay sesión y el rol coincide; si no, manda al login.
// OJO: esto solo oculta pantallas. La seguridad real la pone el backend con el token.
function Protected({ session, role, children }) {
  return session?.user?.role === role ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const [session, setSession] = useState(readStoredSession);
  // Si había una sesión guardada, primero la validamos con el backend antes de mostrar nada
  const [checking, setChecking] = useState(() => Boolean(readStoredSession()?.token));
  const navigate = useNavigate();

  const saveSession = (data) => {
    setSession(data);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } catch {
      /* si el navegador no deja guardar, la sesión dura hasta recargar */
    }
  };

  const clearSession = () => {
    setSession(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* nada que limpiar */
    }
  };

  // Al abrir la página: confirma con el backend que el token sigue siendo válido y que la
  // cuenta existe. Así una sesión vencida, borrada o manipulada a mano no sirve de nada.
  useEffect(() => {
    const stored = readStoredSession();
    if (!stored?.token) return;

    let cancelled = false;
    getMe(stored.token)
      .then(({ user }) => {
        // Se usan los datos que dice el servidor (incluido el rol), no los guardados en el navegador
        if (!cancelled) saveSession({ token: stored.token, user });
      })
      .catch((err) => {
        if (!cancelled && err.status === 401) clearSession();
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Login lo llama con { token, user } cuando el backend confirma las credenciales
  const handleLogin = (data) => {
    saveSession(data);
    navigate(data.user.role === "administrador" ? "/admin" : "/cliente");
  };

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  if (checking) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login onLogin={handleLogin} />} />
      <Route path="/registro" element={<SignUp onRegistered={() => navigate("/login")} />} />
      <Route path="/recuperar" element={<RecoverAccount />} />

      <Route
        path="/admin"
        element={
          <Protected session={session} role="administrador">
            <AdminDashboard onLogout={handleLogout} />
          </Protected>
        }
      />
      <Route
        path="/cliente"
        element={
          <Protected session={session} role="cliente">
            <ClientDashboard onLogout={handleLogout} />
          </Protected>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}