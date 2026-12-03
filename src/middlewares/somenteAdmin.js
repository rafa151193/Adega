export function somenteAdmin(req, res, next) {
  if (!req.usuario) {
    return res.status(401).send({
      erro: "Usuário não autenticado.",
    });
  }

  if (req.usuario.tipo !== "admin") {
    return res.status(403).send({
      erro: "Acesso restrito a administradores.",
    });
  }

  return next();
}

export default somenteAdmin;