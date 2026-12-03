import {
  criarComentario,
  listarComentarios,
  listarComentariosPorBebida,
  buscarComentarioPorId,
  atualizarComentario,
  deletarComentario,
} from "../repositories/ComentarioRepository.js";
import {
  buscarBebidaPorId,
  atualizarBebida,
} from "../repositories/BebidaRepository.js";
import { buscarDegustadorPorId } from "../repositories/DegustadorRepository.js";

async function recalcularMediaBebida(bebidaId) {
  const comentarios = await listarComentariosPorBebida(bebidaId);
  const totalAvaliacoes = comentarios.length;

  const mediaNota =
    totalAvaliacoes === 0
      ? 0
      : Number(
          (
            comentarios.reduce(
              (somaNotas, comentarioItem) => somaNotas + Number(comentarioItem.nota),
              0
            ) / totalAvaliacoes
          ).toFixed(2)
        );

  await atualizarBebida(bebidaId, {
    mediaNota,
    totalAvaliacoes,
  });
}

export const comentarioService = {
  async listar(filtros = {}) {
    return listarComentarios(filtros);
  },

  async buscarPorId(comentarioId) {
    const comentario = await buscarComentarioPorId(comentarioId);
    if (!comentario) {
      const erro = new Error("Comentário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return comentario;
  },

  async criar(dadosComentario) {
    const bebida = await buscarBebidaPorId(dadosComentario.bebida);
    if (!bebida) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }

    const degustador = await buscarDegustadorPorId(dadosComentario.degustador);
    if (!degustador) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    if (
      dadosComentario.nota === undefined ||
      dadosComentario.nota < 0 ||
      dadosComentario.nota > 10
    ) {
      const erro = new Error("A nota deve estar entre 0 e 10.");
      erro.statusCode = 400;
      throw erro;
    }

    const novoComentario = await criarComentario(dadosComentario);
    await recalcularMediaBebida(dadosComentario.bebida);
    return novoComentario;
  },

  async atualizar(comentarioId, dadosAtualizados) {
    if (
      dadosAtualizados.nota !== undefined &&
      (dadosAtualizados.nota < 0 || dadosAtualizados.nota > 10)
    ) {
      const erro = new Error("A nota deve estar entre 0 e 10.");
      erro.statusCode = 400;
      throw erro;
    }

    const comentarioExistente = await buscarComentarioPorId(comentarioId);
    if (!comentarioExistente) {
      const erro = new Error("Comentário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    const bebidaId =
      comentarioExistente.bebida?._id || comentarioExistente.bebida;

    const comentarioAtualizado = await atualizarComentario(
      comentarioId,
      dadosAtualizados
    );

    if (bebidaId) {
      await recalcularMediaBebida(bebidaId);
    }

    return comentarioAtualizado;
  },

  async remover(comentarioId) {
    const comentarioExistente = await buscarComentarioPorId(comentarioId);
    if (!comentarioExistente) {
      const erro = new Error("Comentário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    const bebidaId =
      comentarioExistente.bebida?._id || comentarioExistente.bebida;

    await deletarComentario(comentarioId);

    if (bebidaId) {
      await recalcularMediaBebida(bebidaId);
    }

    return comentarioExistente;
  },
};