import { prisma } from "../db.js";
import { getPaging, buildMeta } from "../utils/paging.js";

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ message: "ID буруу байна" });
    return null;
  }
  return id;
}

// Бүх зохиолч + номын тоо
export async function getAuthors(req, res) {
  const where = {};
  // Бие даалт 3: ?q= нэр эсвэл email-ээр хайх
  if (req.query.q) {
    where.OR = [
      { name: { contains: req.query.q, mode: "insensitive" } },
      { email: { contains: req.query.q, mode: "insensitive" } },
    ];
  }

  // Бие даалт 2: хуудаслалт
  const paging = getPaging(req.query);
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

// Нэг зохиолч
export async function getAuthor(req, res) {
  const id = parseId(req, res);
  if (id === null) return;

  const author = await prisma.author.findUnique({ where: { id } });
  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  res.json(author);
}

// Шинэ зохиолч
export async function createAuthor(req, res) {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: "Мэдээлэл дутуу" });
  }

  try {
    const author = await prisma.author.create({ data: { name, email } });
    res.status(201).json(author);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Энэ email бүртгэлтэй байна" });
    }
    throw err;
  }
}

// Зохиолч устгах — номтой бол 409
export async function deleteAuthor(req, res) {
  const id = parseId(req, res);
  if (id === null) return;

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

// Зохиолчийн номууд
export async function getAuthorBooks(req, res) {
  const authorId = parseId(req, res);
  if (authorId === null) return;

  const author = await prisma.author.findUnique({
    where: { id: authorId },
    include: { books: true },
  });
  if (!author) {
    return res.status(404).json({ message: "Зохиолч олдсонгүй" });
  }
  res.json(author.books);
}

// URL дахь зохиолчид ном нэмэх
export async function createAuthorBook(req, res) {
  const authorId = parseId(req, res);
  if (authorId === null) return;

  const { title, price } = req.body;
  if (!title || typeof price !== "number") {
    return res.status(400).json({ message: "Мэдээлэл дутуу" });
  }

  try {
    const book = await prisma.book.create({
      data: { title, price, authorId },
    });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(404).json({ message: "Зохиолч олдсонгүй" });
    }
    throw err;
  }
}
