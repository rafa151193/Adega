import { Router } from "express";
import { comentarioController } from "../controllers/comentarioController.js";
import { autenticar } from "../middlewares/autenticar.js";

const router = Router();

router.get("/", comentarioController.listar);
router.get("/:id", comentarioController.buscar);
router.post("/", autenticar, comentarioController.criar);
router.put("/:id", autenticar, comentarioController.atualizar);
router.delete("/:id", autenticar, comentarioController.remover);

export default router;