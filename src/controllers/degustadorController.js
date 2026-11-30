import { degustadorService } from "../services/degustadorService.js";

export const degustadorController = {
  async listar(req, res) {
    try {
      const degustadores = await degustadorService.listarTodos(req.query);
      return res.status(200).send(degustadores);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async buscar(req, res) {
    try {
      const degustador = await degustadorService.buscarPorId(req.params.id);
      return res.status(200).send(degustador);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async criar(req, res) {
    try {
      const degustador = await degustadorService.criar(req.body);
      return res.status(201).send(degustador);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async atualizar(req, res) {
    try {
      const degustador = await degustadorService.atualizar(req.params.id, req.body);
      return res.status(200).send(degustador);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async remover(req, res) {
    try {
      await degustadorService.remover(req.params.id);
      return res.status(200).send({ mensagem: "Degustador removido com sucesso." });
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },
};