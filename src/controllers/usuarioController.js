import { usuarioService } from "../services/usuarioService.js";

export const usuarioController = {
  async listar(req, res) {
    try {
      const usuarios = await usuarioService.listarTodos();
      return res.status(200).send(usuarios);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async buscar(req, res) {
    try {
      const usuario = await usuarioService.buscarPorId(req.params.id);
      return res.status(200).send(usuario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async registrar(req, res) {
    try {
      const usuario = await usuarioService.registrar(req.body);
      return res.status(201).send(usuario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async login(req, res) {
    try {
      const resultado = await usuarioService.login(req.body);
      return res.status(200).send(resultado);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async atualizar(req, res) {
    try {
      const usuario = await usuarioService.atualizar(req.params.id, req.body);
      return res.status(200).send(usuario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async remover(req, res) {
    try {
      await usuarioService.remover(req.params.id);
      return res.status(200).send({ mensagem: "Usuário removido com sucesso." });
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },
};