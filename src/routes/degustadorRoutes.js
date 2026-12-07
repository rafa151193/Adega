import { Router } from "express";
import { degustadorController } from "../controllers/degustadorController.js";
import { autenticar } from "../middlewares/autenticar.js";

const router = Router();

router.get("/", degustadorController.listar);
router.get("/meu-perfil", autenticar, degustadorController.meuPerfil);
router.get("/:id", degustadorController.buscar);
router.post("/", autenticar, degustadorController.criar);
router.put("/:id", autenticar, degustadorController.atualizar);
router.delete("/:id", autenticar, degustadorController.remover);

export default router;