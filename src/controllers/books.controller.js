import { prisma } from "../db.js";

// Бүх номыг авах
export async function getBooks(req, res) {
  const books = await prisma.book.findMany();
  res.json(books);
}

// Нэрээр хайх: GET /books/search?q=...
export async function searchBooks(req, res) {
  const q = String(req.query.q ?? "");
  const books = await prisma.book.findMany({
    where: { title: { contains: q, mode: "insensitive" } },
  });
  res.json({ count: books.length, data: books });
}

// Нэг номыг id-аар авах
export async function getBook(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID буруу байна" });
  }

  const book = await prisma.book.findUnique({
    where: { id },
  });

  if (!book) {
    return res.status(404).json({ message: "Ном олдсонгүй" });
  }

  res.json(book);
}

// Шинэ ном үүсгэх
export async function createBook(req, res) {
  const { title, price, author } = req.body;

  if (!title || typeof price !== "number") {
    return res.status(400).json({ message: "Мэдээлэл дутуу" });
  }

  const book = await prisma.book.create({
    data: { title, price, author },
  });

  res.status(201).json(book);
}

// Ном засах (PATCH)
export async function updateBook(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID буруу байна" });
  }

  try {
    const book = await prisma.book.update({
      where: { id },
      data: req.body,
    });
    res.json(book);
  } catch {
    res.status(404).json({ message: "Олдсонгүй" });
  }
}

// Ном устгах (DELETE)
export async function deleteBook(req, res) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID буруу байна" });
  }

  try {
    await prisma.book.delete({
      where: { id },
    });
    res.status(204).end();
  } catch {
    res.status(404).json({ message: "Олдсонгүй" });
  }
}