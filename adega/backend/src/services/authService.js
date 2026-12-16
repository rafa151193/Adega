import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  buscarUsuarioPorEmail,
  buscarUsuarioPorEmailComSenha,
  criarUsuario,
} from "../repositories/UsuarioRepository.js";
import { validarDataNascimento } from "../utils/idade.js";

export async function cadastrarUsuario(dados) {
  if (!dados?.nome || !dados.nome.trim()) {
    const erro = new Error("O nome é obrigatório.");
    erro.statusCode = 400;
    throw erro;
  }

  if (!dados?.email || !dados.email.trim()) {
    const erro = new Error("O e-mail é obrigatório.");
    erro.statusCode = 400;
    throw erro;
  }

  if (!dados?.senha || dados.senha.length < 6) {
    const erro = new Error("A senha precisa ter pelo menos 6 caracteres.");
    erro.statusCode = 400;
    throw erro;
  }

  const dataNascimento = validarDataNascimento(dados.dataNascimento);

  const emailNormalizado = dados.email.trim().toLowerCase();
  const existente = await buscarUsuarioPorEmail(emailNormalizado);
  if (existente) {
    const erro = new Error("E-mail já cadastrado.");
    erro.statusCode = 409;
    throw erro;
  }

  const senhaHash = await bcrypt.hash(dados.senha, 10);

  return await criarUsuario({
    nome: dados.nome.trim(),
    email: emailNormalizado,
    senhaHash,
    dataNascimento,
    tipo: "cliente",
  });
}

export async function fazerLogin(email, senha) {
  if (!email || !senha) {
    return null;
  }

  const usuario = await buscarUsuarioPorEmailComSenha(email);
  if (!usuario || usuario.ativo === false || !usuario.senhaHash) {
    return null;
  }

  const confere = await bcrypt.compare(senha, usuario.senhaHash);
  if (!confere) {
    return null;
  }

  if (!process.env.JWT_SECRET) {
    const erro = new Error("Configuração JWT_SECRET ausente no servidor.");
    erro.statusCode = 500;
    throw erro;
  }

  const token = jwt.sign(
    {
      id: usuario._id,
      nome: usuario.nome,
      email: usuario.email,
      tipo: usuario.tipo,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    }
  );

  return {
    usuario: {
      id: usuario._id,
      nome: usuario.nome,
      email: usuario.email,
      tipo: usuario.tipo,
      dataNascimento: usuario.dataNascimento,
    },
    token,
  };
}

export default {
  cadastrarUsuario,
  fazerLogin,
};