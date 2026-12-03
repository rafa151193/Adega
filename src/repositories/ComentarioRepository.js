import mongoose from "mongoose";
import Comentario from "../models/Comentario.js";
import Bebida from "../models/Bebida.js";

function validarObjectId(id, entidade = "registro") {
  if (!mongoose.isValidObjectId(id)) {
    const erro = new Error(`ID de ${entidade} inválido.`);
    erro.statusCode = 400;
    throw erro;
  }
}

export async function calcularMediaNotasPorBebida(bebidaId) {
  validarObjectId(bebidaId, "bebida");

  const resultado = await Comentario.aggregate([
    {
      $match: {
        bebida: new mongoose.Types.ObjectId(bebidaId),
      },
    },
    {
      $group: {
        _id: "$bebida",
        mediaNota: { $avg: "$nota" },
        totalAvaliacoes: { $sum: 1 },
      },
    },
  ]);

  const media =
    resultado.length > 0
      ? resultado[0]
      : {
          mediaNota: 0,
          totalAvaliacoes: 0,
        };

  return {
    mediaNota: Number(media.mediaNota.toFixed(2)),
    totalAvaliacoes: media.totalAvaliacoes,
  };
}

async function atualizarMediaDaBebida(bebidaId) {
  const dados = await calcularMediaNotasPorBebida(bebidaId);
  await Bebida.findByIdAndUpdate(bebidaId, dados);
}

export async function criarComentario(dadosComentario) {
  const novoComentario = new Comentario(dadosComentario);
  const comentarioSalvo = await novoComentario.save();

  await atualizarMediaDaBebida(comentarioSalvo.bebida);

  return comentarioSalvo;
}

export async function listarComentarios(filtros = {}) {
  return Comentario.find(filtros)
    .populate("bebida", "nome tipo")
    .populate("degustador", "nome apelido")
    .sort({ createdAt: -1 });
}

export async function listarComentariosPorBebida(bebidaId) {
  validarObjectId(bebidaId, "bebida");

  return Comentario.find({ bebida: bebidaId })
    .populate("degustador", "nome apelido")
    .sort({ createdAt: -1 });
}

export async function buscarComentarioPorId(comentarioId) {
  validarObjectId(comentarioId, "comentário");

  return Comentario.findById(comentarioId)
    .populate("bebida")
    .populate("degustador", "nome apelido");
}

export async function atualizarComentario(comentarioId, dadosAtualizados) {
  validarObjectId(comentarioId, "comentário");

  const comentario = await Comentario.findByIdAndUpdate(
    comentarioId,
    dadosAtualizados,
    {
      new: true,
      runValidators: true,
    }
  );

  if (comentario) {
    await atualizarMediaDaBebida(comentario.bebida);
  }

  return comentario;
}

export async function deletarComentario(comentarioId) {
  validarObjectId(comentarioId, "comentário");

  const comentario = await Comentario.findByIdAndDelete(comentarioId);

  if (comentario) {
    await atualizarMediaDaBebida(comentario.bebida);
  }

  return comentario;
}

export default {
  calcularMediaNotasPorBebida,
  criarComentario,
  listarComentarios,
  listarComentariosPorBebida,
  buscarComentarioPorId,
  atualizarComentario,
  deletarComentario,
};