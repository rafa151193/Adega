import mongoose from "mongoose";

function validarUrlImagem(valorUrl) {
  if (!valorUrl) {
    return true;
  }

  try {
    const urlAnalisada = new URL(valorUrl);
    return urlAnalisada.protocol === "http:" || urlAnalisada.protocol === "https:";
  } catch {
    return false;
  }
}

const bebidaSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, "O nome da bebida é obrigatório."],
      trim: true,
    },
    tipo: {
      type: String,
      required: [true, "O tipo da bebida é obrigatório."],
      trim: true,
    },
    categoriaBacklog: {
      type: String,
      enum: {
        values: ["Aguardo", "Lixo", "Prateleira"],
        message: "A categoria deve ser Aguardo, Lixo ou Prateleira.",
      },
      default: "Aguardo",
    },
    preco: {
      type: Number,
      required: [true, "O preço da bebida é obrigatório."],
      min: [0, "O preço não pode ser negativo."],
    },
    alcoolica: {
      type: Boolean,
      default: true,
    },
    emDesconto: {
      type: Boolean,
      default: false,
    },
    percentualDesconto: {
      type: Number,
      default: 0,
      min: [0, "O desconto não pode ser menor que 0%."],
      max: [100, "O desconto não pode ser maior que 100%."],
    },
    imagemUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: validarUrlImagem,
        message: "A URL da imagem deve começar com http:// ou https://.",
      },
    },
    possibilidadesDrinks: {
      type: [String],
      default: [],
    },
    combinacoesComidas: {
      type: [String],
      default: [],
    },
    mediaNota: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    totalAvaliacoes: {
      type: Number,
      default: 0,
      min: 0,
    },
    descricao: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

bebidaSchema.virtual("precoFinal").get(function () {
  if (!this.emDesconto || this.percentualDesconto <= 0) {
    return this.preco;
  }
  const valorDesconto = (this.preco * this.percentualDesconto) / 100;
  return Number((this.preco - valorDesconto).toFixed(2));
});

bebidaSchema.set("toJSON", { virtuals: true });
bebidaSchema.set("toObject", { virtuals: true });

const Bebida = mongoose.model("Bebida", bebidaSchema);
export default Bebida;