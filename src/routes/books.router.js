import { Router } from "express";
import * as c from "../controllers/books.controller.js";

const router = Router();

router.get("/", c.getBooks);
router.get("/search", c.searchBooks);
router.get("/:id", c.getBook);
router.post("/", c.createBook);
router.patch("/:id", c.updateBook);
router.delete("/:id", c.deleteBook);

export default router;
