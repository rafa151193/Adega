import "dotenv/config";
import connectDatabase from "./config/conexao.js";
import app from "./app.js";

const portaServidor = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    await connectDatabase();
    app.listen(portaServidor, () => {
      console.log(`Adega rodando na porta: ${portaServidor}`);
    });
  } catch (erro) {
    console.error("Erro ao iniciar o servidor:", erro.message);
    process.exit(1);
  }
}

iniciarServidor();