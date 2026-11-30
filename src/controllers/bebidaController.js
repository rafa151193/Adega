import { bebidaService } from "../services/bebidaService.js";

export const bebidaController = {
  async listar(req, res) {
    try {
      const bebidas = await bebidaService.listar(req.query);
      return res.status(200).send(bebidas);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async buscar(req, res) {
    try {
      const bebida = await bebidaService.buscarPorId(req.params.id);
      return res.status(200).json(bebida);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async criar(req, res) {
    try {
      const bebida = await bebidaService.criar(req.body);
      return res.status(201).send(bebida);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async atualizar(req, res) {
    try {
      const bebida = await bebidaService.atualizar(req.params.id, req.body);
      return res.status(200).send(bebida);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async remover(req, res) {
    try {
      await bebidaService.remover(req.params.id);
      return res.status(200).send({ mensagem: "Bebida removida com sucesso." });
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },
};