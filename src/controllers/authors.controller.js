import { prisma } from "../db.js";
import { getPaging, buildMeta } from "../utils/paging.js";

// GET /authors — номын тоо, ?q= хайлт, хуудаслалттай
export async function getAuthors(req, res) {
  const query = req.valid.query;
  const where = {};
  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { email: { contains: query.q, mode: "insensitive" } },
    ];
  }

  const paging = getPaging(query);
  const [authors, total] = await Promise.all([
    prisma.author.findMany({
      where,
      orderBy: { id: "asc" },
      skip: paging.skip,
      take: paging.limit,
      include: { _count: { select: { books: true } } },
    }),
    prisma.author.count({ where }),
  ]);

  res.json({ data: authors, meta: buildMeta(paging, total) });
}

// GET /authors/:id
export async function getAuthor(req, res) {
  const author = await prisma.author.findUnique({ where: { id: req.valid.params.id } });
  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  res.json(author);
}

// POST /authors
export async function createAuthor(req, res) {
  try {
    const author = await prisma.author.create({ data: req.valid.body });
    res.status(201).json(author);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
    }
    throw err;
  }
}

// PATCH /authors/:id
export async function updateAuthor(req, res) {
  try {
    const author = await prisma.author.update({
      where: { id: req.valid.params.id },
      data: req.valid.body,
    });
    res.json(author);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    throw err;
  }
}

// DELETE /authors/:id — номтой бол 409
export async function deleteAuthor(req, res) {
  const id = req.valid.params.id;
  const author = await prisma.author.findUnique({
    where: { id },
    include: { _count: { select: { books: true } } },
  });
  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  if (author._count.books > 0) {
    return res.status(409).json({ message: "Зохиолч номтой тул устгах боломжгүй" });
  }

  await prisma.author.delete({ where: { id } });
  res.status(204).end();
}

// GET /authors/:id/books
export async function getAuthorBooks(req, res) {
  const author = await prisma.author.findUnique({
    where: { id: req.valid.params.id },
    include: { books: true },
  });
  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  res.json(author.books);
}

// POST /authors/:id/books — authorId-г URL-аас авна
export async function createAuthorBook(req, res) {
  try {
    const book = await prisma.book.create({
      data: { ...req.valid.body, authorId: req.valid.params.id },
    });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    throw err;
  }
}
