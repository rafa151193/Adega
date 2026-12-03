import {
  criarDegustador,
  listarDegustadores,
  buscarDegustadorPorId,
  buscarDegustadorPorUsuarioId,
  atualizarDegustador,
  deletarDegustador,
} from "../repositories/DegustadorRepository.js";
import { buscarUsuarioPorId } from "../repositories/UsuarioRepository.js";

export const degustadorService = {
  async listarTodos(filtros = {}) {
    return listarDegustadores(filtros);
  },

  async buscarPorId(degustadorId) {
    const degustador = await buscarDegustadorPorId(degustadorId);
    if (!degustador) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return degustador;
  },

  async criar(dadosDegustador) {
    const usuarioId = dadosDegustador.usuarioId || dadosDegustador.usuario;

    if (!usuarioId) {
      const erro = new Error("O ID do usuário é obrigatório.");
      erro.statusCode = 400;
      throw erro;
    }

    const usuarioExiste = await buscarUsuarioPorId(usuarioId);
    if (!usuarioExiste) {
      const erro = new Error("O usuário associado não existe.");
      erro.statusCode = 404;
      throw erro;
    }

    const jaEhDegustador = await buscarDegustadorPorUsuarioId(usuarioId);
    if (jaEhDegustador) {
      const erro = new Error("Este usuário já possui perfil de degustador.");
      erro.statusCode = 400;
      throw erro;
    }

    return criarDegustador({
      ...dadosDegustador,
      usuarioId,
    });
  },

  async atualizar(degustadorId, dadosAtualizados) {
    const degustadorAtualizado = await atualizarDegustador(
      degustadorId,
      dadosAtualizados
    );
    if (!degustadorAtualizado) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return degustadorAtualizado;
  },

  async remover(degustadorId) {
    const degustadorRemovido = await deletarDegustador(degustadorId);
    if (!degustadorRemovido) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return degustadorRemovido;
  },
};