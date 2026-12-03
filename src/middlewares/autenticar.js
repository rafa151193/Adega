import jwt from "jsonwebtoken";

export function autenticar(req, res, next) {
  const cabecalhoAutorizacao = req.headers.authorization;

  if (!cabecalhoAutorizacao || !cabecalhoAutorizacao.startsWith("Bearer ")) {
    return res.status(401).send({
      erro: "Token de autenticação não fornecido.",
    });
  }

  const token = cabecalhoAutorizacao.split(" ")[1];

  if (!process.env.JWT_SECRET) {
    return res.status(500).send({
      erro: "Configuração JWT_SECRET ausente no servidor.",
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = payload;
    return next();
  } catch (erro) {
    return res.status(401).send({
      erro: "Token inválido ou expirado.",
    });
  }
}

export default autenticar;