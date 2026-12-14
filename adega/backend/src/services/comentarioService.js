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

function extrairId(valorReferencia) {
  if (!valorReferencia) {
    return null;
  }
  return typeof valorReferencia === "object" && valorReferencia._id
    ? String(valorReferencia._id)
    : String(valorReferencia);
}

async function recalcularMediaBebida(bebidaId) {
  const comentarios = await listarComentariosPorBebida(bebidaId);
  const totalAvaliacoes = comentarios.length;

  const mediaNota =
    totalAvaliacoes === 0
      ? 0
      : Number(
          (
            comentarios.reduce(
              (somaNotas, comentarioItem) =>
                somaNotas + Number(comentarioItem.nota || 0),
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

    const bebidaAnteriorId = extrairId(comentarioExistente.bebida);

    const comentarioAtualizado = await atualizarComentario(
      comentarioId,
      dadosAtualizados
    );

    const bebidaAtualId = extrairId(
      comentarioAtualizado?.bebida || dadosAtualizados.bebida
    );

    if (bebidaAnteriorId) {
      await recalcularMediaBebida(bebidaAnteriorId);
    }

    if (bebidaAtualId && bebidaAtualId !== bebidaAnteriorId) {
      await recalcularMediaBebida(bebidaAtualId);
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

    const bebidaId = extrairId(comentarioExistente.bebida);

    await deletarComentario(comentarioId);

    if (bebidaId) {
      await recalcularMediaBebida(bebidaId);
    }

    return comentarioExistente;
  },
};