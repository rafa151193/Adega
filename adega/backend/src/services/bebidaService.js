import {
  criarBebida,
  listarBebidas,
  buscarBebidaPorId,
  atualizarBebida,
  deletarBebida,
} from "../repositories/BebidaRepository.js";

export const bebidaService = {
  async listar(queryParams = {}) {
    const filtros = {};
    const statusBacklog = queryParams.categoriaBacklog || queryParams.backlog;

    if (statusBacklog) {
      const statusValidos = ["Aguardo", "Lixo", "Prateleira"];
      if (!statusValidos.includes(statusBacklog)) {
        const erro = new Error(
          "Status de backlog inválido. Use: Aguardo, Lixo ou Prateleira."
        );
        erro.statusCode = 400;
        throw erro;
      }
      filtros.categoriaBacklog = statusBacklog;
    }

    if (queryParams.notaMinima !== undefined) {
      const nota = Number(queryParams.notaMinima);
      if (Number.isNaN(nota)) {
        const erro = new Error("notaMinima deve ser um número válido.");
        erro.statusCode = 400;
        throw erro;
      }
      filtros.mediaNota = { $gte: nota };
    }

    const filtroDesconto = queryParams.emDesconto ?? queryParams.temDesconto;
    if (filtroDesconto !== undefined) {
      filtros.emDesconto = filtroDesconto === "true";
    }

    if (queryParams.drink) {
      filtros.possibilidadesDrinks = {
        $regex: queryParams.drink,
        $options: "i",
      };
    }

    if (queryParams.comida) {
      filtros.combinacoesComidas = {
        $regex: queryParams.comida,
        $options: "i",
      };
    }

    return listarBebidas(filtros);
  },

  async buscarPorId(bebidaId) {
    const bebida = await buscarBebidaPorId(bebidaId);
    if (!bebida) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }
    return bebida;
  },

 async criar(dadosBebida) {
    if (
      !dadosBebida.nome ||
      !dadosBebida.tipo ||
      dadosBebida.preco === undefined
    ) {
      const erro = new Error(
        "Nome, tipo e preço da bebida são obrigatórios."
      );
      erro.statusCode = 400;
      throw erro;
    }

    const bebidaLimpa = { ...dadosBebida };
    delete bebidaLimpa.mediaNota;
    delete bebidaLimpa.totalAvaliacoes;

    return criarBebida(bebidaLimpa);
  },

  async atualizar(bebidaId, dadosAtualizados) {
    const dadosLimpos = { ...dadosAtualizados };
    delete dadosLimpos.mediaNota;
    delete dadosLimpos.totalAvaliacoes;

    const bebidaAtualizada = await atualizarBebida(bebidaId, dadosLimpos);
    if (!bebidaAtualizada) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }
    return bebidaAtualizada;
  },

  async remover(bebidaId) {
    const bebidaRemovida = await deletarBebida(bebidaId);
    if (!bebidaRemovida) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }
    return bebidaRemovida;
  },
};
