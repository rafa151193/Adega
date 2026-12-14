import mongoose from "mongoose";
import Bebida from "../models/Bebida.js";

function validarObjectId(bebidaId) {
  if (!mongoose.isValidObjectId(bebidaId)) {
    const erro = new Error("ID de bebida inválido.");
    erro.statusCode = 400;
    throw erro;
  }
}

export async function criarBebida(dadosBebida) {
  const novaBebida = new Bebida(dadosBebida);
  return novaBebida.save();
}

export async function listarBebidas(filtros = {}) {
  return Bebida.find(filtros).sort({ createdAt: -1 });
}

export async function buscarBebidaPorId(bebidaId) {
  validarObjectId(bebidaId);
  return Bebida.findById(bebidaId);
}

export async function listarBebidasComDesconto() {
  return Bebida.find({
    emDesconto: true,
    percentualDesconto: { $gt: 0 },
  }).sort({ createdAt: -1 });
}

export async function listarBebidasPorStatusBacklog(statusBacklog) {
  return Bebida.find({
    categoriaBacklog: statusBacklog,
  }).sort({ createdAt: -1 });
}

export async function listarBebidasPorNotaMinima(notaMinima) {
  return Bebida.find({
    mediaNota: { $gte: notaMinima },
  }).sort({ mediaNota: -1 });
}

export async function atualizarBebida(bebidaId, dadosAtualizados) {
  validarObjectId(bebidaId);
  return Bebida.findByIdAndUpdate(bebidaId, dadosAtualizados, {
    new: true,
    runValidators: true,
  });
}

export async function deletarBebida(bebidaId) {
  validarObjectId(bebidaId);
  return Bebida.findByIdAndDelete(bebidaId);
}

export default {
  criarBebida,
  listarBebidas,
  buscarBebidaPorId,
  listarBebidasComDesconto,
  listarBebidasPorStatusBacklog,
  listarBebidasPorNotaMinima,
  atualizarBebida,
  deletarBebida,
};