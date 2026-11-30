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
    return await listarUsuarios();
  },

  async buscarPorId(id) {
    const usuario = await buscarUsuarioPorId(id);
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
      senha: senhaHash,
    });

    return {
      id: novoUsuario._id,
      nome: novoUsuario.nome,
      email: novoUsuario.email,
    };
  },

  async login({ email, senha }) {
    const usuario = await buscarUsuarioComSenhaPorEmail(email);
    if (!usuario) {
      const erro = new Error("Credenciais inválidas.");
      erro.statusCode = 400;
      throw erro;
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      const erro = new Error("Credenciais inválidas.");
      erro.statusCode = 400;
      throw erro;
    }

    const token = jwt.sign(
      { id: usuario._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_SECRET_IN || "1h" }
    );

    return { token };
  },

  async atualizar(id, dados) {
    if (dados.senha) {
      dados.senha = await bcrypt.hash(dados.senha, 10);
    }

    const atualizado = await atualizarUsuario(id, dados);
    if (!atualizado) {
      const erro = new Error("Usuário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    return atualizado;
  },

  async remover(id) {
    const removido = await deletarUsuario(id);
    if (!removido) {
      const erro = new Error("Usuário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    return removido;
  },
};