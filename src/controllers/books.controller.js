import { prisma } from "../db.js";
import { getPaging, buildMeta } from "../utils/paging.js";

// Query-гийн тоон утгыг шалгана: тоо биш бол 400
function toNumber(value, name) {
  const n = Number(value);
  if (Number.isNaN(n)) {
    throw { status: 400, message: `${name} тоо байх ёстой` };
  }
  return n;
}

// ?authorId, ?available, ?q, ?author, ?minPrice, ?maxPrice, ?ids
function buildWhere(query) {
  const where = {};

  if (query.authorId) {
    where.authorId = toNumber(query.authorId, "authorId");
  }
  if (query.available) {
    where.isAvailable = query.available === "true";
  }
  if (query.q) {
    where.title = { contains: query.q, mode: "insensitive" };
  }
  if (query.author) {
    where.author = {
      name: { contains: query.author, mode: "insensitive" },
    };
  }

  const price = {};
  if (query.minPrice) price.gte = toNumber(query.minPrice, "minPrice");
  if (query.maxPrice) price.lte = toNumber(query.maxPrice, "maxPrice");
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  // Бие даалт 1: ?ids=1,3,5
  if (query.ids) {
    const ids = query.ids.split(",").map((id) => toNumber(id, "ids"));
    where.id = { in: ids };
  }

  return where;
}

// ?sort=price&order=asc эсвэл ?sort=-price (desc), ?sort=price (asc)
function buildOrderBy(query) {
  const allowed = ["title", "price", "createdAt"];
  let sort = String(query.sort ?? "");
  let order = query.order === "asc" ? "asc" : "desc";

  // Бие даалт 2: "-" угтвартай бол desc, угтваргүй бол asc
  if (sort.startsWith("-")) {
    sort = sort.slice(1);
    order = "desc";
  } else if (sort && !query.order) {
    order = "asc";
  }

  if (!allowed.includes(sort)) {
    sort = "createdAt";
    order = "desc";
  }
  // id-аар хоёрдогч эрэмбэ: утга тэнцүү үед дараалал тогтвортой байж,
  // хуудас солиход ном давтагдахгүй / алга болохгүй
  return [{ [sort]: order }, { id: order }];
}

// Бүх номыг авах (шүүлтүүр, эрэмбэлэлт, хуудаслалттай)
export async function getBooks(req, res) {
  const paging = getPaging(req.query);
  const where = buildWhere(req.query);

  // findMany ба count ижил where-тэй, зэрэг явуулна
  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: buildOrderBy(req.query),
      skip: paging.skip,
      take: paging.limit,
      include: { author: true },
    }),
    prisma.book.count({ where }),
  ]);

  res.json({ data: books, meta: buildMeta(paging, total) });
}

// Нэрээр хайх: GET /books/search?q=...
export async function searchBooks(req, res) {
  const q = String(req.query.q ?? "");
  const books = await prisma.book.findMany({
    where: { title: { contains: q, mode: "insensitive" } },
    include: { author: true },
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
    include: { author: true },
  });

  if (!book) {
    return res.status(404).json({ message: "Ном олдсонгүй" });
  }

  res.json(book);
}

// Шинэ ном үүсгэх
export async function createBook(req, res) {
  const { title, price, authorId } = req.body;

  if (!title || typeof price !== "number" || typeof authorId !== "number") {
    return res.status(400).json({ message: "Мэдээлэл дутуу" });
  }

  try {
    const book = await prisma.book.create({
      data: { title, price, authorId },
    });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    throw err;
  }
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
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй" });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Олдсонгүй" });
    }
    throw err;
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