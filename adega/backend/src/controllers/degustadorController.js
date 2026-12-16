import { degustadorService } from "../services/degustadorService.js";
import { buscarDegustadorPorUsuarioId } from "../repositories/DegustadorRepository.js";
import Bebida from "../models/Bebida.js";
import { usuarioService } from "../services/usuarioService.js";
import { ehMaiorDeIdade } from "../utils/idade.js";

export const degustadorController = {
  async listar(req, res) {
    try {
      const degustadores = await degustadorService.listarTodos();
      res.status(200).send(degustadores);
    } catch (erro) {
      res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async meuPerfil(req, res) {
    try {
      const perfil = await buscarDegustadorPorUsuarioId(req.usuario.id);
      if (!perfil) {
        return res
          .status(404)
          .send({ erro: "Perfil de degustador não encontrado." });
      }
      res.status(200).send(perfil);
    } catch (erro) {
      res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async buscar(req, res) {
    try {
      const degustador = await degustadorService.buscarPorId(req.params.id);
      res.status(200).send(degustador);
    } catch (erro) {
      res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async criar(req, res) {
    try {
      const dadosDegustador = {
        ...req.body,
        usuarioId: req.usuario.id,
      };
      delete dadosDegustador.usuario;

      const novoDegustador = await degustadorService.criar(dadosDegustador);
      res.status(201).send(novoDegustador);
    } catch (erro) {
      res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async atualizar(req, res) {
    try {
      const degustador = await degustadorService.buscarPorId(req.params.id);
      const idDono =
        degustador.usuarioId?._id?.toString() ||
        degustador.usuarioId?.toString();

      const ehDono = idDono === req.usuario.id;
      const ehAdmin = req.usuario.tipo === "admin";

      if (!ehDono && !ehAdmin) {
        return res.status(403).send({
          erro: "Você só pode editar o seu próprio perfil de degustador.",
        });
      }

      const dadosAtualizados = { ...req.body };
      delete dadosAtualizados.usuarioId;
      delete dadosAtualizados.usuario;

      if (!ehAdmin && Array.isArray(dadosAtualizados.prateleira)) {
        const jaNaPrateleira = new Set(
          (degustador.prateleira || []).map((item) => (item._id || item).toString())
        );
        const novas = dadosAtualizados.prateleira
          .map((item) => String(item))
          .filter((id) => !jaNaPrateleira.has(id));

        if (novas.length) {
          const dono = await usuarioService.buscarPorId(idDono);
          const alcoolicas = await Bebida.countDocuments({
            _id: { $in: novas },
            alcoolica: { $ne: false },
          });
          if (alcoolicas > 0 && !ehMaiorDeIdade(dono.dataNascimento)) {
            return res.status(403).send({
              erro: dono.dataNascimento
                ? "Menores de 18 anos não podem colocar bebida alcoólica na prateleira."
                : "Informe sua data de nascimento para colocar bebida alcoólica na prateleira.",
            });
          }
        }
      }

      const atualizado = await degustadorService.atualizar(
        req.params.id,
        dadosAtualizados
      );
      res.status(200).send(atualizado);
    } catch (erro) {
      res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },

  async remover(req, res) {
    try {
      const degustador = await degustadorService.buscarPorId(req.params.id);
      const idDono =
        degustador.usuarioId?._id?.toString() ||
        degustador.usuarioId?.toString();

      const ehDono = idDono === req.usuario.id;
      const ehAdmin = req.usuario.tipo === "admin";

      if (!ehDono && !ehAdmin) {
        return res.status(403).send({
          erro: "Você só pode remover o seu próprio perfil de degustador.",
        });
      }

      await degustadorService.remover(req.params.id);
      res
        .status(200)
        .send({ mensagem: "Perfil de degustador removido com sucesso." });
    } catch (erro) {
      res.status(erro.statusCode || 400).send({ erro: erro.message });
    }
  },
};