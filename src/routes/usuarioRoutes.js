import { Router } from "express";
import { usuarioController } from "../controllers/usuarioController.js";
import { autenticar } from "../middlewares/autenticar.js";
import { somenteAdmin } from "../middlewares/somenteAdmin.js";

const router = Router();

router.get("/", autenticar, somenteAdmin, usuarioController.listar);
router.get("/:id", autenticar, usuarioController.buscar);
router.put("/:id", autenticar, usuarioController.atualizar);
router.delete("/:id", autenticar, usuarioController.remover);

export default router;