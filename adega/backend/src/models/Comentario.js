import mongoose from "mongoose";

const comentarioSchema = new mongoose.Schema(
  {
    bebida: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bebida",
      required: [true, "A bebida é obrigatória."],
    },
    degustador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Degustador",
      required: [true, "O degustador é obrigatório."],
    },
    nota: {
      type: Number,
      required: [true, "A nota é obrigatória."],
      min: [0, "A nota mínima é 0."],
      max: [10, "A nota máxima é 10."],
    },
    texto: {
      type: String,
      required: [true, "O texto é obrigatório."],
      trim: true,
    },
  },
  { timestamps: true }
);

const Comentario = mongoose.model("Comentario", comentarioSchema);
export default Comentario;