import { Router } from "express";
import { bebidaController } from "../controllers/bebidaController.js";
import { autenticar } from "../middlewares/autenticar.js";
import { somenteAdmin } from "../middlewares/somenteAdmin.js";

const router = Router();

router.get("/", bebidaController.listar);
router.get("/:id", bebidaController.buscar);
router.post("/", autenticar, somenteAdmin, bebidaController.criar);
router.put("/:id", autenticar, somenteAdmin, bebidaController.atualizar);
router.delete("/:id", autenticar, somenteAdmin, bebidaController.remover);

export default router;