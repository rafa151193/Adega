import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      trim: true,
      required: [true, "O nome é obrigatório"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      required: [true, "O e-mail é obrigatório"],
    },
    senhaHash: {
      type: String,
      required: [true, "A senha é obrigatória"],
      select: false,
    },
    tipo: {
      type: String,
      enum: {
        values: ["cliente", "admin"],
        message: "{VALUE} não é um tipo válido",
      },
      default: "cliente",
    },
    dataNascimento: {
      type: Date,
    },
    ativo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.senhaHash;
        return ret;
      },
    },
  }
);

const Usuario = mongoose.model("Usuario", usuarioSchema);

export default Usuario;