import { Router } from "express";
import { degustadorController } from "../controllers/degustadorController.js";
import { autenticarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", degustadorController.listar);
router.get("/:id", degustadorController.buscar);
router.post("/", autenticarToken, degustadorController.criar);
router.put("/:id", autenticarToken, degustadorController.atualizar);
router.delete("/:id", autenticarToken, degustadorController.remover);

export default router;