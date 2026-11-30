import { comentarioService } from "../services/comentarioService.js";

export const comentarioController = {
  async listar(req, res) {
    try {
      const comentarios = await comentarioService.listar(req.query);
      return res.status(200).send(comentarios);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async buscar(req, res) {
    try {
      const comentario = await comentarioService.buscarPorId(req.params.id);
      return res.status(200).send(comentario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async criar(req, res) {
    try {
      const comentario = await comentarioService.criar(req.body);
      return res.status(201).send(comentario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async atualizar(req, res) {
    try {
      const comentario = await comentarioService.atualizar(req.params.id, req.body);
      return res.status(200).send(comentario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async remover(req, res) {
    try {
      await comentarioService.remover(req.params.id);
      return res.status(200).send({ mensagem: "Comentário removido com sucesso." });
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },
};