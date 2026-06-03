import { Router } from "express";
import { DashboardController } from "./dashboard.controller";
import auth from "../../middlewares/auth";
import { UserRole } from "@prisma/client";

const router = Router();

router.get(
    "/",
    auth(UserRole.ADMIN, UserRole.SUPERADMIN),
    DashboardController.getDashboardStats
);

router.get(
    "/sales-analytics",
    auth(UserRole.ADMIN, UserRole.SUPERADMIN),
    DashboardController.getSalesAnalytics
);

router.get(
    "/recent-activities",
    auth(UserRole.ADMIN, UserRole.SUPERADMIN),
    DashboardController.getRecentActivities
);


export const DashboardRoutes = router;