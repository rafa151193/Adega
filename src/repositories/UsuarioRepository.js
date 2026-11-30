import mongoose from "mongoose";
import Usuario from "../models/Usuario.js";

function validarObjectId(id) {
    if (!mongoose.isValidObjectId(id)) {
        throw new Error("ID de usuário inválido.");
    }
}

export async function criarUsuario(dadosUsuario) {
    const novoUsuario = new Usuario(dadosUsuario);
    return novoUsuario.save();
}

export async function listarUsuarios() {
    return Usuario.find().sort({ createdAt: -1 });
}

export async function buscarUsuarioPorId(usuarioId) {
    validarObjectId(usuarioId);
    return Usuario.findById(usuarioId);
}

export async function buscarUsuarioPorEmail(email) {
    return Usuario.findOne({
        email: email.toLowerCase().trim(),
    });
}

export async function buscarUsuarioComSenhaPorEmail(
    email
) {
    return Usuario.findOne({
        email: email.toLowerCase().trim(),
    }).select("+senha");
}

export async function atualizarUsuario(
    usuarioId,
    dadosAtualizados
) {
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
    return Usuario.findByIdAndDelete(usuarioId);
}
