import express from "express";
import authRoutes from "./routes/authRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import degustadorRoutes from "./routes/degustadorRoutes.js";
import bebidaRoutes from "./routes/bebidaRoutes.js";
import comentarioRoutes from "./routes/comentarioRoutes.js";

const app = express();

const origensPermitidas = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origem) => origem.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origem = req.headers.origin;
  const liberada =
    origem &&
    (origensPermitidas.includes("*") ||
      origensPermitidas.includes(origem) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origem));

  if (liberada) {
    res.setHeader("Access-Control-Allow-Origin", origem);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(liberada ? 204 : 403);
  }
  return next();
});

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ mensagem: "API Adega online." });
});

app.use("/auth", authRoutes);
app.use("/usuarios", usuarioRoutes);
app.use("/degustadores", degustadorRoutes);
app.use("/bebidas", bebidaRoutes);
app.use("/comentarios", comentarioRoutes);

app.use((req, res) => {
  res.status(404).json({ mensagem: "Rota não encontrada." });
});

app.use((erro, req, res, next) => {
  const statusCode = erro.statusCode || 500;
  res.status(statusCode).json({
    erro: erro.message || "Erro interno do servidor.",
  });
});

export default app;