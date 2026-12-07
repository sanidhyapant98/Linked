import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import {
  createLink,
  listLinks,
  getLinkStats,
  modifyLink,
} from "../controllers/linkController";

const router = Router();

router.post("/", authMiddleware, createLink);
router.get("/", authMiddleware, listLinks);
router.get("/:shortCode/stats", authMiddleware, getLinkStats);
router.put("/:id", authMiddleware, modifyLink);

export default router;
