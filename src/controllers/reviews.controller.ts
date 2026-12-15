import type { Request, Response } from "express";
import { prisma } from "../db.js";
import { isPrismaError } from "../utils/prismaError.js";
import type { IdParams } from "../schemas/common.js";
import type { CreateReview } from "../schemas/review.js";

// GET /books/:id/reviews
export async function getBookReviews(req: Request, res: Response) {
  const book = await prisma.book.findUnique({
    where: { id: (req.valid!.params as IdParams).id },
    include: { reviews: { orderBy: { id: "desc" } } },
  });
  if (!book) {
    res.status(404).json({ message: "Ном олдсонгүй" });
    return;
  }
  res.json(book.reviews);
}

// POST /books/:id/reviews
export async function createBookReview(req: Request, res: Response) {
  try {
    const review = await prisma.review.create({
      data: { ...(req.valid!.body as CreateReview), bookId: (req.valid!.params as IdParams).id },
    });
    res.status(201).json(review);
  } catch (err) {
    if (isPrismaError(err, "P2003")) {
      res.status(404).json({ message: "Ном олдсонгүй" });
      return;
    }
    throw err;
  }
}
