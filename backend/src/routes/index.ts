import { Router } from "express";
import authRouter from "./auth";
import linksRouter from "./links";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ message: "Linked API" });
});

router.use("/auth", authRouter);
router.use("/links", linksRouter);

export default router;
