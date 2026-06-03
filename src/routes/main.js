import { Router } from "express";
import chatRoute from "./chat.js";
import documentRoute from "./documents.js";
import uploadRoute from "./upload.js";
import statsRoute from "./stats.js";

const router = Router();

router.use("/chat", chatRoute);
router.use("/document", documentRoute);
router.use("/upload", uploadRoute);
router.use("/stats", statsRoute);

export default router;
