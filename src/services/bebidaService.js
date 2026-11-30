import {
  criarBebida,
  listarBebidas,
  buscarBebidasPorID,
  atualizarBebida,
  deletarBebida,
} from "../repositories/BebidaRepository.js";

export const bebidaService = {
  // Implementa os filtros das regras de negócio:
  // 1. Backlog (Aguardo, Lixo, Prateleira)
  // 2. Classificação por nota (notaMinima) e possibilidades de drinks
  // 3. Cupom de desconto (temDesconto) e combinação de comidas
  async listar(queryParams = {}) {
    const filtros = {};

    if (queryParams.backlog) {
      const statusValidos = ["Aguardo", "Lixo", "Prateleira"];
      if (!statusValidos.includes(queryParams.backlog)) {
        const erro = new Error("Status de backlog inválido. Use: Aguardo, Lixo ou Prateleira.");
        erro.statusCode = 400;
        throw erro;
      }
      filtros.backlog = queryParams.backlog;
    }
  if (queryParams.notaMinima !== undefined) {
      filtros.notaMedia = { $gte: Number(queryParams.notaMinima) };
    }
    if (queryParams.temDesconto !== undefined) {
      filtros.temDesconto = queryParams.temDesconto === "true";
    }
    if (queryParams.drink) {
      filtros.possibilidadesDrinks = { $regex: queryParams.drink, $options: "i" };
    }
    if (queryParams.comida) {
      filtros.combinacoesComidas = { $regex: queryParams.comida, $options: "i" };
    }
    return await bebidaRepository.find(filtros);
  },
async buscarPorId(id) {
    const bebida = await bebidaRepository.findById(id);
    if (!bebida) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }
    return bebida;
  },
  async criar(dados) {
    if (!dados.nome || !dados.tipo) {
      const erro = new Error("Nome e tipo da bebida são obrigatórios.");
      erro.statusCode = 400;
      throw erro;
    }
    return await bebidaRepository.create(dados);
  },
  async atualizar(id, dados) {
    const atualizada = await bebidaRepository.update(id, dados);
    if (!atualizada) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }
    return atualizada;
  },
  async remover(id) {
    const removida = await bebidaRepository.delete(id);
    if (!removida) {
      const erro = new Error("Bebida não encontrada.");
      erro.statusCode = 404;
      throw erro;
    }
    return removida;
  },
};