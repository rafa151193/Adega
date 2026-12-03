import jwt from "jsonwebtoken";

export function autenticarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send({ erro: "Token não fornecido." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    req.usuarioId = decoded.id ?? decoded.usuarioId;
    return next();
  } catch (erro) {
    return res.status(401).send({ erro: "Token inválido ou expirado." });
  }
}

export const autenticar = autenticarToken;
export default autenticarToken;