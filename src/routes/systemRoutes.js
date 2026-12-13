import { Router } from "express";

import {
    getHealth,
    getReadiness,
    getSystemInformation,
} from "../controllers/systemController.js";

const router = Router();

router.get("/health", getHealth);

router.get("/ready", getReadiness);

router.get("/system", (req, res) => {
    if (!req.user) {
        return res.redirect("/auth/login");
    }

    if (req.user.role !== "admin") {
        return res.status(403).send("Administrator access required.");
    }

    return res.render("ejs/system.ejs");
});

router.get("/api/system/status", (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required.",
        });
    }

    if (req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Administrator access required.",
        });
    }

    return getSystemInformation(req, res, next);
});

export default router;
