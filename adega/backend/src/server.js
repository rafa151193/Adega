import "dotenv/config";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import connectDatabase from "./config/conexao.js";
import app from "./app.js";

const portaServidor = process.env.PORT || 3000;

const nomeArquivoAtual = fileURLToPath(import.meta.url);
const diretorioAtual = path.dirname(nomeArquivoAtual);
const pastaFrontend = path.resolve(diretorioAtual, "../frontend");

function iniciarFrontend() {
  const processoFrontend = spawn("npm", ["run", "dev"], {
    cwd: pastaFrontend,
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      VITE_API_TARGET: `http://localhost:${portaServidor}`,
    },
  });

  // Garante que ao apertar Ctrl+C no terminal, ambos os servidores fechem juntos
  const encerrarTudo = () => {
    processoFrontend.kill();
    process.exit(0);
  };

  process.on("SIGINT", encerrarTudo);
  process.on("SIGTERM", encerrarTudo);
}

async function iniciarServidor() {
  try {
    await connectDatabase();
    app.listen(portaServidor, () => {
      console.log(`Adega API rodando na porta: ${portaServidor}`);
      console.log("Iniciando o Front-end (Vite)...");
      iniciarFrontend();
    });
  } catch (erro) {
    console.error("Erro ao iniciar o servidor:", erro.message);
    process.exit(1);
  }
}

iniciarServidor();