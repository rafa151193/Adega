import mongoose from "mongoose";
import Degustador from "../models/Degustador.js";

const listasPermitidas = [
    "aguardo",
    "lixo",
    "prateleira",
];

function validarObjectId(id, entidade = "registro") {
    if (!mongoose.isValidObjectId(id)) {
        throw new Error(`ID de ${entidade} inválido.`);
    }
}

function validarNomeLista(nomeLista) {
    if (!listasPermitidas.includes(nomeLista)) {
        throw new Error(
            "Lista inválida. Use aguardo, lixo ou prateleira."
        );
    }
}

export async function criarDegustador(
    dadosDegustador
) {
    const novoDegustador = new Degustador(
        dadosDegustador
    );

    return novoDegustador.save();
}

export async function listarDegustadores() {
    return Degustador.find()
        .populate("usuarioId", "nome email")
        .sort({ createdAt: -1 });
}

// Alias para preservar o nome usado anteriormente.
export const listaDegustador = listarDegustadores;

export async function buscarDegustadorPorID(
    degustadorId
) {
    validarObjectId(degustadorId, "degustador");

    return Degustador.findById(degustadorId)
        .populate("usuarioId", "nome email")
        .populate("aguardo")
        .populate("lixo")
        .populate("prateleira");
}

export async function buscarDegustadorPorUsuarioId(
    usuarioId
) {
    validarObjectId(usuarioId, "usuário");

    return Degustador.findOne({ usuarioId })
        .populate("usuarioId", "nome email")
        .populate("aguardo")
        .populate("lixo")
        .populate("prateleira");
}

export async function adicionarBebidaNaLista(
    degustadorId,
    nomeLista,
    bebidaId
) {
    validarObjectId(degustadorId, "degustador");
    validarObjectId(bebidaId, "bebida");
    validarNomeLista(nomeLista);

    return Degustador.findByIdAndUpdate(
        degustadorId,
        {
            $addToSet: {
                [nomeLista]: bebidaId,
            },
        },
        {
            new: true,
            runValidators: true,
        }
    ).populate(nomeLista);
}

export async function removerBebidaDaLista(
    degustadorId,
    nomeLista,
    bebidaId
) {
    validarObjectId(degustadorId, "degustador");
    validarObjectId(bebidaId, "bebida");
    validarNomeLista(nomeLista);

    return Degustador.findByIdAndUpdate(
        degustadorId,
        {
            $pull: {
                [nomeLista]: bebidaId,
            },
        },
        {
            new: true,
            runValidators: true,
        }
    ).populate(nomeLista);
}

export async function atualizarDegustador(
    degustadorId,
    dadosAtualizados
) {
    validarObjectId(degustadorId, "degustador");

    return Degustador.findByIdAndUpdate(
        degustadorId,
        dadosAtualizados,
        {
            new: true,
            runValidators: true,
        }
    );
}

export async function deletarDegustador(
    degustadorId
) {
    validarObjectId(degustadorId, "degustador");

    return Degustador.findByIdAndDelete(
        degustadorId
    );
}

