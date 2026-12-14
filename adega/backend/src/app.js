import express from "express";
import authRoutes from "./routes/authRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import degustadorRoutes from "./routes/degustadorRoutes.js";
import bebidaRoutes from "./routes/bebidaRoutes.js";
import comentarioRoutes from "./routes/comentarioRoutes.js";

const app = express();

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