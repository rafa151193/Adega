import { Router } from "express";
import { usuarioController } from "../controllers/usuarioController.js";
import { autenticarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/registrar", usuarioController.registrar);
router.post("/login", usuarioController.login);

router.get("/", autenticarToken, usuarioController.listar);
router.get("/:id", autenticarToken, usuarioController.buscar);
router.put("/:id", autenticarToken, usuarioController.atualizar);
router.delete("/:id", autenticarToken, usuarioController.remover);

export default router;