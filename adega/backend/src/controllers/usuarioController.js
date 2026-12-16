import { usuarioService } from "../services/usuarioService.js";
import { validarDataNascimento } from "../utils/idade.js";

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
      const ehDono = req.params.id === req.usuario.id;
      const ehAdmin = req.usuario.tipo === "admin";

      if (!ehDono && !ehAdmin) {
        return res.status(403).send({
          erro: "Você só pode visualizar os dados da sua própria conta.",
        });
      }

      const usuario = await usuarioService.buscarPorId(req.params.id);
      return res.status(200).send(usuario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async atualizar(req, res) {
    try {
      const ehDono = req.params.id === req.usuario.id;
      const ehAdmin = req.usuario.tipo === "admin";

      if (!ehDono && !ehAdmin) {
        return res.status(403).send({
          erro: "Você só pode editar a sua própria conta.",
        });
      }

      const dadosAtualizados = { ...req.body };

      if (!ehAdmin) {
        delete dadosAtualizados.tipo;
        delete dadosAtualizados.ativo;
      }

      if (dadosAtualizados.dataNascimento !== undefined && !ehAdmin) {
        const atual = await usuarioService.buscarPorId(req.params.id);
        if (atual.dataNascimento) {
          delete dadosAtualizados.dataNascimento;
        } else {
          dadosAtualizados.dataNascimento = validarDataNascimento(
            dadosAtualizados.dataNascimento
          );
        }
      }

      const usuario = await usuarioService.atualizar(
        req.params.id,
        dadosAtualizados
      );
      return res.status(200).send(usuario);
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async remover(req, res) {
    try {
      const ehDono = req.params.id === req.usuario.id;
      const ehAdmin = req.usuario.tipo === "admin";

      if (!ehDono && !ehAdmin) {
        return res.status(403).send({
          erro: "Você só pode remover a sua própria conta.",
        });
      }

      await usuarioService.remover(req.params.id);
      return res.status(200).send({ mensagem: "Usuário removido com sucesso." });
    } catch (erro) {
      return res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },
};