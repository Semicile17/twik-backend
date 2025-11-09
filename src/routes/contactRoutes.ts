import { Router } from "express";
import { verifyToken } from "../middlewares/authMiddleware";
import { 
  fetchAllContacts, 
  addContact, 
  recentContacts

} from "../controllers/contactController";

const router = Router();

router.get("/", verifyToken, fetchAllContacts);
// router.get("/search", verifyToken, searchContacts);
router.post("/", verifyToken, addContact);
// router.delete("/:contactId", verifyToken, deleteContact);
router.get('/recent',verifyToken,recentContacts);

export default router;
