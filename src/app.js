import express from "express";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import degustadorRoutes from "./routes/degustadorRoutes.js";
import bebidaRoutes from "./routes/bebidaRoutes.js";
import comentarioRoutes from "./routes/comentarioRoutes.js";

const app = express();

app.use(express.json());

app.use("/usuarios", usuarioRoutes);
app.use("/degustadores", degustadorRoutes);
app.use("/bebidas", bebidaRoutes);
app.use("/comentarios", comentarioRoutes);

app.get("/", (req, res) => {
  res.status(200).json({ mensagem: "API Adega online." });
});

export default app;