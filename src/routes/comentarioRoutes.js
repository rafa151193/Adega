import { Router } from "express";
import { comentarioController } from "../controllers/comentarioController.js";
import { autenticarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", comentarioController.listar);
router.get("/:id", comentarioController.buscar);
router.post("/", autenticarToken, comentarioController.criar);
router.put("/:id", autenticarToken, comentarioController.atualizar);
router.delete("/:id", autenticarToken, comentarioController.remover);

export default router;