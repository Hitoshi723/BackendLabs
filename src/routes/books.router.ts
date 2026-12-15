import { Router } from "express";
import * as c from "../controllers/books.controller.js";
import * as r from "../controllers/reviews.controller.js";
import { validate } from "../middlewares/validate.js";
import { idParams } from "../schemas/common.js";
import {
  createBookSchema,
  updateBookSchema,
  bookListQuerySchema,
  searchQuerySchema,
} from "../schemas/book.js";
import { createReviewSchema } from "../schemas/review.js";

const router = Router();
const withId = validate(idParams, "params");

router.get("/", validate(bookListQuerySchema, "query"), c.getBooks);
router.get("/search", validate(searchQuerySchema, "query"), c.searchBooks);
router.get("/:id", withId, c.getBook);
router.post("/", validate(createBookSchema), c.createBook);
router.patch("/:id", withId, validate(updateBookSchema), c.updateBook);
router.delete("/:id", withId, c.deleteBook);

router.get("/:id/reviews", withId, r.getBookReviews);
router.post("/:id/reviews", withId, validate(createReviewSchema), r.createBookReview);

export default router;
