import { Router } from "express";
import * as c from "../controllers/authors.controller.js";
import { validate } from "../middlewares/validate.js";
import { idParams } from "../schemas/common.js";
import { createAuthorSchema, updateAuthorSchema, authorListQuerySchema } from "../schemas/author.js";
import { authorBookSchema } from "../schemas/book.js";

const router = Router();
const withId = validate(idParams, "params");

router.get("/", validate(authorListQuerySchema, "query"), c.getAuthors);
router.get("/:id", withId, c.getAuthor);
router.post("/", validate(createAuthorSchema), c.createAuthor);
router.patch("/:id", withId, validate(updateAuthorSchema), c.updateAuthor);
router.delete("/:id", withId, c.deleteAuthor);
router.get("/:id/books", withId, c.getAuthorBooks);
router.post("/:id/books", withId, validate(authorBookSchema), c.createAuthorBook);

export default router;
