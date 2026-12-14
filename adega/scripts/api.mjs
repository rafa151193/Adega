// Sobe a API do backend (mesma logica do backend/src/server.js, sem abrir o front antigo) com CORS.
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { comCors } from "./cors.mjs";

const raiz = path.dirname(fileURLToPath(import.meta.url));
const backend = path.resolve(raiz, "../backend");
const requireBackend = createRequire(path.join(backend, "package.json"));
requireBackend("dotenv").config({ path: path.join(backend, ".env"), quiet: true });

const carregar = (arquivo) => import(pathToFileURL(path.join(backend, arquivo)).href);
const { default: connectDatabase } = await carregar("src/config/conexao.js");
const { default: app } = await carregar("src/app.js");

const porta = process.env.PORT || 3000;
try {
  await connectDatabase();
  http.createServer(comCors(app)).listen(porta, () => {
    console.log(`Adega API rodando em http://localhost:${porta}`);
  });
} catch (erro) {
  console.error("Erro ao iniciar a API:", erro.message);
  process.exit(1);
}
