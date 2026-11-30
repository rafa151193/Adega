import { Router } from "express";
import { bebidaController } from "../controllers/bebidaController.js";
import { autenticarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", bebidaController.listar);
router.get("/:id", bebidaController.buscar);
router.post("/", autenticarToken, bebidaController.criar);
router.put("/:id", autenticarToken, bebidaController.atualizar);
router.delete("/:id", autenticarToken, bebidaController.remover);

export default router;