import { Router } from "express";
import { HomeContentController } from "./homeContent.controller";
import { fileUpload } from "../../utils/fileUpload";

const router = Router();

router.post("/", HomeContentController.createHomeContent);
router.post(
    "/brand",
    fileUpload.upload.single("image"),
    HomeContentController.createBrand
);
router.get("/brand", HomeContentController.getBrands);
router.get("/brand/:id", HomeContentController.getSingleBrand);
// router.patch("/brand/:id", HomeContentController.editBrand);
router.delete("/brand/:id", HomeContentController.deleteBrand);
router.get("/", HomeContentController.getContent);
router.get("/:id", HomeContentController.getSIngleContent);
router.patch("/:id", HomeContentController.editContent);
router.delete("/:id", HomeContentController.deleteContent);



export const HomeContentRoutes = router;