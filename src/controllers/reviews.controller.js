import { prisma } from "../db.js";

// GET /books/:id/reviews
export async function getBookReviews(req, res) {
  const book = await prisma.book.findUnique({
    where: { id: req.valid.params.id },
    include: { reviews: { orderBy: { id: "desc" } } },
  });
  if (!book) {
    return res.status(404).json({ message: "Ном олдсонгүй" });
  }
  res.json(book.reviews);
}

// POST /books/:id/reviews
export async function createBookReview(req, res) {
  try {
    const review = await prisma.review.create({
      data: { ...req.valid.body, bookId: req.valid.params.id },
    });
    res.status(201).json(review);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(404).json({ message: "Ном олдсонгүй" });
    }
    throw err;
  }
}
