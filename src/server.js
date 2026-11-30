import connectDatabase from "./config/conexao.js";
import { conectarBanco } from "./config/database.js";
import aplicacaoServidor from "./app.js"; // ajuste para o caminho/nome real do seu app Express

const portaServidor = 3000;

aplicacaoServidor.listen(portaServidor, () => {
    console.log(`Adega rodando na porta: ${portaServidor}`);
});





