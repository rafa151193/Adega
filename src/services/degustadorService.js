import * as DegustadorRepository from "../repositories/DegustadorRepository.js";
import { buscarUsuarioPorId } from "../repositories/UsuarioRepository.js";

export const degustadorService = {
  async listarTodos(filtros = {}) {
    return await DegustadorRepository.find(filtros);
  },

  async buscarPorId(id) {
    const degustador = await DegustadorRepository.findById(id);
    if (!degustador) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return degustador;
  },

  async criar(dados) {
    const usuarioExiste = await buscarUsuarioPorId(dados.usuario);
    if (!usuarioExiste) {
      const erro = new Error("O usuário associado não existe.");
      erro.statusCode = 404;
      throw erro;
    }

    const jaEhDegustador = await DegustadorRepository.findByUsuarioId(dados.usuario);
    if (jaEhDegustador) {
      const erro = new Error("Este usuário já possui perfil de degustador.");
      erro.statusCode = 400;
      throw erro;
    }

    return await DegustadorRepository.create(dados);
  },

  async atualizar(id, dados) {
    const atualizado = await DegustadorRepository.update(id, dados);
    if (!atualizado) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return atualizado;
  },

  async remover(id) {
    const removido = await DegustadorRepository.delete(id);
    if (!removido) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return removido;
  },
};