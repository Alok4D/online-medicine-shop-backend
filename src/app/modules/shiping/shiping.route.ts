import { Router } from "express";
import { ShipingController } from "./shiping.controller";

const router = Router();

router.post("/create", ShipingController.createShipping);
router.get("/", ShipingController.getAllShippings);
router.put("/:id", ShipingController.updateShipping);
router.delete("/:id", ShipingController.deleteShipping);

export const ShipingRoutes = router;
