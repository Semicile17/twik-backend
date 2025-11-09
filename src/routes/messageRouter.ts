import { Router } from "express";
import { verifyToken } from "../middlewares/authMiddleware";
import { fetchAllMessagesByConversationId, saveMessage } from "../controllers/messageController";

const router = Router();

router.get("/:conversationId", verifyToken, fetchAllMessagesByConversationId);


export default router;
