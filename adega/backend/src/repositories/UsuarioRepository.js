import mongoose from "mongoose";
import Usuario from "../models/Usuario.js";

function validarObjectId(usuarioId) {
  if (!mongoose.isValidObjectId(usuarioId)) {
    const erro = new Error("ID de usuário inválido.");
    erro.statusCode = 400;
    throw erro;
  }
}

export async function criarUsuario(dadosUsuario) {
  const novoUsuario = new Usuario(dadosUsuario);
  return await novoUsuario.save();
}

export async function listarUsuarios() {
  return await Usuario.find().sort({ createdAt: -1 });
}

export async function buscarUsuarioPorId(usuarioId) {
  validarObjectId(usuarioId);
  return await Usuario.findById(usuarioId);
}

export async function buscarUsuarioPorEmail(email) {
  if (!email) return null;
  return await Usuario.findOne({
    email: email.toLowerCase().trim(),
  });
}

export async function buscarUsuarioPorEmailComSenha(email) {
  if (!email) return null;
  return await Usuario.findOne({
    email: email.toLowerCase().trim(),
  }).select("+senhaHash");
}

export async function buscarUsuarioComSenhaPorEmail(email) {
  return await buscarUsuarioPorEmailComSenha(email);
}

export async function atualizarUsuario(usuarioId, dadosAtualizados) {
  validarObjectId(usuarioId);
  const usuario = await Usuario.findById(usuarioId);
  if (!usuario) {
    return null;
  }
  Object.assign(usuario, dadosAtualizados);
  await usuario.save();
  return usuario;
}

export async function deletarUsuario(usuarioId) {
  validarObjectId(usuarioId);
  return await Usuario.findByIdAndDelete(usuarioId);
}

export default {
  criarUsuario,
  listarUsuarios,
  buscarUsuarioPorId,
  buscarUsuarioPorEmail,
  buscarUsuarioPorEmailComSenha,
  buscarUsuarioComSenhaPorEmail,
  atualizarUsuario,
  deletarUsuario,
};