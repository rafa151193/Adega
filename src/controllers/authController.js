import { cadastrarUsuario, fazerLogin } from "../services/authService.js";

export async function cadastro(req, res) {
  try {
    const usuario = await cadastrarUsuario(req.body);
    return res.status(201).send({
      mensagem: "Usuário cadastrado com sucesso.",
      usuario,
    });
  } catch (erro) {
    const statusCode = erro.statusCode || 400;
    return res.status(statusCode).send({
      erro: erro.message || "Erro ao cadastrar usuário.",
    });
  }
}

export async function login(req, res) {
  try {
    const { email, senha } = req.body;
    const resultado = await fazerLogin(email, senha);

    if (!resultado) {
      return res.status(401).send({
        erro: "E-mail ou senha inválidos.",
      });
    }

    return res.status(200).send({
      mensagem: "Login realizado com sucesso.",
      ...resultado,
    });
  } catch (erro) {
    const statusCode = erro.statusCode || 500;
    return res.status(statusCode).send({
      erro: erro.message || "Erro ao realizar login.",
    });
  }
}

export const authController = {
  cadastro,
  login,
};

export default authController;