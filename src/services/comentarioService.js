import comentarioRepository from "../repositories/ComentarioRepository.js";
import bebidaRepository from "../repositories/BebidaRepository.js";
import * as DegustadorRepository from "../repositories/DegustadorRepository.js";
import { buscarDegustadorPorID } from "../repositories/DegustadorRepository.js";

async function recalcularMediaBebida(bebidaId) {
  const comentarios = await comentarioRepository.findByBebida(bebidaId);
  const totalAvaliacoes = comentarios.length;

  const notaMedia =
    totalAvaliacoes === 0
      ? 0
      : Number(
          (
            comentarios.reduce((acc, item) => acc + item.nota, 0) /
            totalAvaliacoes
          ).toFixed(2)
        );

  await bebidaRepository.update(bebidaId, { notaMedia, totalAvaliacoes });
}

export const comentarioService = {
  async listar(filtros = {}) {
    return await comentarioRepository.find(filtros);
  },

  async buscarPorId(id) {
    const comentario = await comentarioRepository.findById(id);
    if (!comentario) {
      const erro = new Error("Comentário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }
    return comentario;
  },

  async criar(dados) {
    const bebida = await bebidaRepository.findById(dados.bebida);
    if (!bebida) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }

const degustador = await buscarDegustadorPorID(dados.degustador);
    if (!degustador) {
      const erro = new Error("Degustador não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    if (dados.nota < 0 || dados.nota > 10) {
      const erro = new Error("A nota deve estar entre 0 e 10.");
      erro.statusCode = 400;
      throw erro;
    }

    const novoComentario = await comentarioRepository.create(dados);
    await recalcularMediaBebida(dados.bebida);
    return novoComentario;
  },

  async atualizar(id, dados) {
    const existente = await comentarioRepository.findById(id);
    if (!existente) {
      const erro = new Error("Comentário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    const atualizado = await comentarioRepository.update(id, dados);
    await recalcularMediaBebida(existente.bebida._id);
    return atualizado;
  },

  async remover(id) {
    const existente = await comentarioRepository.findById(id);
    if (!existente) {
      const erro = new Error("Comentário não encontrado.");
      erro.statusCode = 404;
      throw erro;
    }

    await comentarioRepository.delete(id);
    await recalcularMediaBebida(existente.bebida._id);
    return existente;
  },
};

