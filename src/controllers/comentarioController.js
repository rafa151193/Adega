import { comentarioService } from "../services/comentarioService.js";
import { buscarDegustadorPorUsuarioId } from "../repositories/DegustadorRepository.js";

export const comentarioController = {
  async listar(req, res) {
    try {
      const filtros = {};
      if (req.query.bebidaId) {
        filtros.bebida = req.query.bebidaId;
      }
      const comentarios = await comentarioService.listar(filtros);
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
      const degustador = await buscarDegustadorPorUsuarioId(req.usuario.id);
      if (!degustador) {
        return res.status(403).send({
          erro: "Você precisa criar um perfil de degustador antes de comentar.",
        });
      }

      const dadosComentario = {
        ...req.body,
        degustador: degustador._id,
        bebida: req.body.bebidaId || req.body.bebida,
      };
      delete dadosComentario.degustadorId;
      delete dadosComentario.bebidaId;

      const comentario = await comentarioService.criar(dadosComentario);
      return res.status(201).send(comentario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async atualizar(req, res) {
    try {
      const comentarioExistente = await comentarioService.buscarPorId(
        req.params.id
      );
      const degustadorLogado = await buscarDegustadorPorUsuarioId(req.usuario.id);

      const idAutorComentario =
        comentarioExistente.degustador?._id?.toString() ||
        comentarioExistente.degustador?.toString();

      const ehDono =
        degustadorLogado &&
        idAutorComentario === degustadorLogado._id.toString();
      const ehAdmin = req.usuario.tipo === "admin";

      if (!ehDono && !ehAdmin) {
        return res.status(403).send({
          erro: "Você só pode editar os seus próprios comentários.",
        });
      }

      const dadosAtualizados = { ...req.body };
      delete dadosAtualizados.degustadorId;
      delete dadosAtualizados.degustador;
      delete dadosAtualizados.bebidaId;
      delete dadosAtualizados.bebida;

      const comentario = await comentarioService.atualizar(
        req.params.id,
        dadosAtualizados
      );
      return res.status(200).send(comentario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async remover(req, res) {
    try {
      const comentarioExistente = await comentarioService.buscarPorId(
        req.params.id
      );
      const degustadorLogado = await buscarDegustadorPorUsuarioId(req.usuario.id);

      const idAutorComentario =
        comentarioExistente.degustador?._id?.toString() ||
        comentarioExistente.degustador?.toString();

      const ehDono =
        degustadorLogado &&
        idAutorComentario === degustadorLogado._id.toString();
      const ehAdmin = req.usuario.tipo === "admin";

      if (!ehDono && !ehAdmin) {
        return res.status(403).send({
          erro: "Você só pode remover os seus próprios comentários.",
        });
      }

      await comentarioService.remover(req.params.id);
      return res
        .status(200)
        .send({ mensagem: "Comentário removido com sucesso." });
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },
};