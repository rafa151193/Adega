// Libera o front (outra porta) a chamar a API, sem alterar nenhum arquivo do backend.
const extras = (process.env.CORS_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function comCors(app) {
  return (req, res) => {
    const origem = req.headers.origin;
    const liberada = origem && (local.test(origem) || extras.includes("*") || extras.includes(origem));
    if (liberada) {
      res.setHeader("Access-Control-Allow-Origin", origem);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    }
    if (req.method === "OPTIONS") {
      res.statusCode = liberada ? 204 : 403;
      return res.end();
    }
    return app(req, res);
  };
}
