// Sobe API + front juntos. Uso: npm run dev
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const porta = process.env.PORT || "3000";
const env = { ...process.env, PORT: porta, VITE_API_URL: `http://localhost:${porta}` };

const filhos = [
  ["API  ", "node", ["scripts/api.mjs"], raiz],
  ["FRONT", "npm", ["run", "dev"], path.join(raiz, "frontend")],
].map(([nome, cmd, args, cwd]) => {
  const p = spawn(cmd, args, { cwd, env, shell: true, stdio: ["ignore", "pipe", "pipe"] });
  const prefixo = (fluxo) => fluxo.on("data", (d) =>
    String(d).split(/\r?\n/).filter(Boolean).forEach((l) => console.log(`[${nome}] ${l}`)));
  prefixo(p.stdout); prefixo(p.stderr);
  p.on("exit", (c) => { console.log(`[${nome}] encerrou (${c})`); encerrar(); });
  return p;
});

function encerrar() { filhos.forEach((p) => { try { p.kill(); } catch {} }); process.exit(0); }
process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);
