import mongoose from "mongoose";

const degustadorSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, "O nome do degustador é obrigatório."],
      trim: true,
    },
    apelido: {
      type: String,
      trim: true,
    },
    especialidade: {
      type: String,
      default: "Geral",
      trim: true,
    },
    biografia: {
      type: String,
      maxlength: [300, "A biografia deve ter no máximo 300 caracteres."],
      trim: true,
    },
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: [true, "O usuário associado é obrigatório."],
      unique: true,
    },
    aguardo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Bebida",
      },
    ],
    lixo: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Bebida",
      },
    ],
    prateleira: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Bebida",
      },
    ],
  },
  { timestamps: true }
);

const Degustador = mongoose.model("Degustador", degustadorSchema);
export default Degustador;