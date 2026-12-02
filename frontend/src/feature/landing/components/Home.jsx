import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Container,
  GlobalStyles,
  Grid,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import EventNoteIcon from "@mui/icons-material/EventNote";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import SavingsIcon from "@mui/icons-material/Savings";
import EmailIcon from "@mui/icons-material/Email";
import Navbar from "./Navbar";
// Fotos de los destinos: están en la carpeta public/, así que se usan con ruta que empieza por "/"
// (sin import). Los nombres deben coincidir EXACTO, incluida la extensión.
const imagen1 = "/imagen1.jpeg";
const imagen2 = "/imagen2.jpg";
const imagen3 = "/imagen3.jpg";

// Destinos de ejemplo para las tarjetas de la página de inicio
const featured = [
  {
    id: 1,
    name: "Cartagena",
    country: "Colombia",
    category: "Playa",
    dailyCost: 350000,
    recommendation: "Visita la ciudad amurallada al atardecer y toma un tour a las Islas del Rosario.",
    image: imagen1,
  },
  {
    id: 2,
    name: "Cusco",
    country: "Perú",
    category: "Cultura",
    dailyCost: 280000,
    recommendation: "Llega con unos días de anticipación para aclimatarte a la altura antes de ir a Machu Picchu.",
    image: imagen2,
  },
  {
    id: 3,
    name: "San Andrés",
    country: "Colombia",
    category: "Playa",
    dailyCost: 400000,
    recommendation: "Alquila un carrito de golf para recorrer la isla y no te pierdas el mar de siete colores.",
    image: imagen3,
  },
];

const formatCOP = (n) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(n);

const steps = [
  {
    icon: <SearchIcon fontSize="large" />,
    title: "1. Explora",
    text: "Descubre destinos con recomendaciones y costos aproximados por día.",
  },
  {
    icon: <EventNoteIcon fontSize="large" />,
    title: "2. Planea",
    text: "Elige fechas, define tu presupuesto y arma tu itinerario en minutos.",
  },
  {
    icon: <SavingsIcon fontSize="large" />,
    title: "3. Ahorra",
    text: "Sigue tu progreso de ahorro para que llegues tranquilo a tu viaje.",
  },
  {
    icon: <FlightTakeoffIcon fontSize="large" />,
    title: "4. Viaja",
    text: "Disfruta tu aventura con todo organizado desde el primer día.",
  },
];

export default function Home() {
  return (
    <>
      {/* Scroll suave y margen para que la navbar no tape los títulos */}
      <GlobalStyles
        styles={{
          html: { scrollBehavior: "smooth" },
          "[id]": { scrollMarginTop: "72px" },
        }}
      />

      <Navbar />

      {/* Punto de referencia principal de la página (landmark <main>) */}
      <Box component="main">

      {/* ---------- HERO ---------- */}
      <Box
        id="inicio"
        sx={{
          position: "relative",
          color: "white",
          minHeight: { xs: 560, md: 680 },
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          overflow: "hidden",
          // Foto de fondo + degradado oscuro a la izquierda para que el texto se lea bien
          backgroundImage: `linear-gradient(90deg, rgba(8,20,38,0.88) 0%, rgba(8,20,38,0.6) 50%, rgba(8,20,38,0.25) 100%), url(${imagen1})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Container maxWidth="lg" sx={{ py: { xs: 8, md: 10 } }}>
          <Box sx={{ maxWidth: 640 }}>
            <Chip
              label="Tu planificador de viajes"
              size="small"
              sx={{
                mb: 3,
                color: "white",
                fontWeight: 600,
                letterSpacing: 0.5,
                bgcolor: "rgba(8,20,38,0.55)",
                border: "1px solid rgba(255,255,255,0.35)",
                backdropFilter: "blur(6px)",
              }}
            />
            <Typography
              variant="h1"
              fontWeight={800}
              sx={{ fontSize: { xs: "2.4rem", md: "3.9rem" }, lineHeight: 1.08, letterSpacing: -1 }}
            >
              Descubre el mundo,{" "}
              <Box component="span" sx={{ color: "#ffca28" }}>
                planea cada detalle
              </Box>
            </Typography>
            <Typography
              variant="h6"
              sx={{ mt: 3, mb: 4, maxWidth: 520, fontWeight: 400, lineHeight: 1.6, color: "white" }}
            >
              Elige tu destino, define tu presupuesto y organiza tu itinerario en un solo lugar.
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button
                href="/registro"
                size="large"
                variant="contained"
                color="secondary"
                sx={{ px: 4, py: 1.5, fontWeight: 700, borderRadius: 2 }}
              >
                Empezar a planear
              </Button>
              <Button
                href="#destinos"
                size="large"
                variant="outlined"
                sx={{
                  px: 4,
                  py: 1.5,
                  fontWeight: 700,
                  borderRadius: 2,
                  color: "white",
                  borderColor: "rgba(255,255,255,0.7)",
                  "&:hover": { borderColor: "white", bgcolor: "rgba(255,255,255,0.12)" },
                }}
              >
                Ver destinos
              </Button>
            </Stack>
          </Box>
        </Container>

        {/* Franja de ventajas sobre la foto */}
        <Container maxWidth="lg" sx={{ pb: { xs: 4, md: 6 } }}>
          <Grid container spacing={2}>
            {[
              { icon: <SearchIcon />, title: "Destinos con costos", text: "Precio aproximado por día" },
              { icon: <SavingsIcon />, title: "Presupuesto claro", text: "Sabe cuánto ahorrar" },
              { icon: <EventNoteIcon />, title: "Itinerario a tu medida", text: "Fechas y actividades" },
            ].map((f) => (
              <Grid key={f.title} size={{ xs: 12, sm: 4 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 2,
                    borderRadius: 3,
                    bgcolor: "rgba(8,20,38,0.62)",
                    border: "1px solid rgba(255,255,255,0.22)",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <Box sx={{ display: "flex", p: 1.2, borderRadius: 2, bgcolor: "rgba(255,255,255,0.18)" }}>
                    {f.icon}
                  </Box>
                  <Box>
                    <Typography fontWeight={700} variant="subtitle1" component="p" lineHeight={1.2}>
                      {f.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: "white" }}>
                      {f.text}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ---------- DESTINOS DESTACADOS ---------- */}
      <Box id="destinos" sx={{ py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" component="h2" fontWeight={700} align="center" gutterBottom>
            Destinos destacados
          </Typography>
          <Typography color="text.secondary" align="center" sx={{ mb: 5 }}>
            Algunos lugares que nuestros viajeros más planean.
          </Typography>

          <Grid container spacing={3}>
            {featured.map((d) => (
              <Grid key={d.id} size={{ xs: 12, md: 4 }}>
                <Card sx={{ height: "100%" }}>
                  <Box sx={{ position: "relative" }}>
                    <CardMedia
                      component="img"
                      height="180"
                      image={d.image}
                      alt={`${d.name}, ${d.country}`}
                    />
                    <Chip
                      label={d.category}
                      size="small"
                      sx={{ position: "absolute", left: 16, bottom: 12, bgcolor: "white" }}
                    />
                  </Box>
                  <CardContent>
                    <Typography variant="h6" component="h3">{d.name}</Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {d.country} · desde {formatCOP(d.dailyCost)} por día
                    </Typography>
                    <Typography variant="body2">{d.recommendation}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: "center", mt: 4 }}>
            <Button href="/login" variant="outlined">
              Inicia sesión para ver todos los destinos
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ---------- CÓMO FUNCIONA ---------- */}
      <Box id="como-funciona" sx={{ py: 8, bgcolor: "grey.100" }}>
        <Container maxWidth="lg">
          <Typography variant="h4" component="h2" fontWeight={700} align="center" gutterBottom>
            ¿Cómo funciona?
          </Typography>
          <Typography color="text.secondary" align="center" sx={{ mb: 5 }}>
            Cuatro pasos para pasar de la idea al viaje.
          </Typography>

          <Grid container spacing={4}>
            {steps.map((step) => (
              <Grid key={step.title} size={{ xs: 12, sm: 6, md: 3 }}>
                <Box sx={{ textAlign: "center" }}>
                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      mx: "auto",
                      mb: 2,
                      borderRadius: "50%",
                      bgcolor: "primary.main",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {step.icon}
                  </Box>
                  <Typography variant="h6" component="h3" gutterBottom>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.text}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ---------- LLAMADO A LA ACCIÓN ---------- */}
      <Box sx={{ py: 8, textAlign: "center", bgcolor: "#0d47a1", color: "white" }}>
        <Container maxWidth="sm">
          <Typography variant="h4" component="h2" fontWeight={700} gutterBottom>
            ¿Listo para tu próxima aventura?
          </Typography>
          <Typography sx={{ mb: 3 }}>
            Crea tu cuenta gratis y empieza a planear hoy mismo.
          </Typography>
          <Button href="/registro" size="large" variant="contained" color="secondary">
            Crear cuenta gratis
          </Button>
        </Container>
      </Box>

      </Box>
      {/* ---------- CONTACTO / FOOTER ---------- */}
      <Box id="contacto" component="footer" sx={{ py: 6, bgcolor: "grey.900", color: "grey.300" }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h6" component="h2" color="white" gutterBottom>
                ViajaFácil
              </Typography>
              <Typography variant="body2">
                Tu planificador de viajes: destinos, presupuesto e itinerarios en un solo lugar.
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <Typography variant="subtitle1" component="h3" color="white" gutterBottom>
                Enlaces
              </Typography>
              <Stack spacing={0.5}>
                <Link href="#destinos" color="inherit" underline="hover">Destinos</Link>
                <Link href="#como-funciona" color="inherit" underline="hover">Cómo funciona</Link>
                <Link href="/login" color="inherit" underline="hover">Iniciar sesión</Link>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <Typography variant="subtitle1" component="h3" color="white" gutterBottom>
                Contacto
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <EmailIcon fontSize="small" />
                <Typography variant="body2">contacto@viajafacil.com</Typography>
              </Box>
            </Grid>
          </Grid>
          <Typography variant="caption" display="block" align="center" sx={{ mt: 4, color: "grey.400" }}>
            © {new Date().getFullYear()} ViajaFácil. Todos los derechos reservados.
          </Typography>
        </Container>
      </Box>
    </>
  );
}