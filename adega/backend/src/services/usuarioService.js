import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  criarUsuario,
  listarUsuarios,
  buscarUsuarioPorId,
  buscarUsuarioPorEmail,
  buscarUsuarioComSenhaPorEmail,
  atualizarUsuario,
  deletarUsuario,
} from "../repositories/UsuarioRepository.js";

export const usuarioService = {
  async listarTodos() {
    return listarUsuarios();
  },

  async buscarPorId(usuarioId) {
    const usuario = await buscarUsuarioPorId(usuarioId);
    if (!usuario) {
      const erro = new Error("Usuário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return usuario;
  },

  async registrar({ nome, email, senha }) {
    if (!nome || !email || !senha) {
      const erro = new Error("Nome, e-mail e senha são obrigatórios.");
      erro.statusCode = 400;
      throw erro;
    }

    const existente = await buscarUsuarioPorEmail(email);
    if (existente) {
      const erro = new Error("Este e-mail já está registrado.");
      erro.statusCode = 400;
      throw erro;
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const novoUsuario = await criarUsuario({
      nome,
      email,
      senhaHash,
    });

    return {
      id: novoUsuario._id,
      nome: novoUsuario.nome,
      email: novoUsuario.email,
    };
  },

  async login({ email, senha }) {
    if (!email || !senha) {
      const erro = new Error("E-mail e senha são obrigatórios.");
      erro.statusCode = 400;
      throw erro;
    }

    const usuario = await buscarUsuarioComSenhaPorEmail(email);
    if (!usuario) {
      const erro = new Error("Credenciais inválidas.");
      erro.statusCode = 401;
      throw erro;
    }

    const hashArmazenado = usuario.senhaHash || usuario.senha;
    const senhaValida = await bcrypt.compare(senha, hashArmazenado);
    if (!senhaValida) {
      const erro = new Error("Credenciais inválidas.");
      erro.statusCode = 401;
      throw erro;
    }

    const token = jwt.sign(
      { usuarioId: usuario._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );

    return { token };
  },

  async atualizar(usuarioId, dadosUsuario) {
    const dadosParaAtualizar = { ...dadosUsuario };

    if (dadosParaAtualizar.senha) {
      dadosParaAtualizar.senhaHash = await bcrypt.hash(
        dadosParaAtualizar.senha,
        10
      );
      delete dadosParaAtualizar.senha;
    } else if (dadosParaAtualizar.senhaHash) {
      dadosParaAtualizar.senhaHash = await bcrypt.hash(
        dadosParaAtualizar.senhaHash,
        10
      );
    }

    const usuarioAtualizado = await atualizarUsuario(
      usuarioId,
      dadosParaAtualizar
    );
    if (!usuarioAtualizado) {
      const erro = new Error("Usuário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return usuarioAtualizado;
  },

  async remover(usuarioId) {
    const usuarioRemovido = await deletarUsuario(usuarioId);
    if (!usuarioRemovido) {
      const erro = new Error("Usuário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return usuarioRemovido;
  },
};