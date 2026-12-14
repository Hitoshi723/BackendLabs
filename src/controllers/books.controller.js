import { prisma } from "../db.js";
import { getPaging, buildMeta } from "../utils/paging.js";

// query нь validate-ээр шалгагдсан (тоо нь тоо, available нь boolean, ids нь массив)
function buildWhere(query) {
  const where = {};

  if (query.authorId !== undefined) where.authorId = query.authorId;
  if (query.available !== undefined) where.isAvailable = query.available;
  if (query.q) {
    where.title = { contains: query.q, mode: "insensitive" };
  }
  if (query.author) {
    where.author = {
      name: { contains: query.author, mode: "insensitive" },
    };
  }

  const price = {};
  if (query.minPrice !== undefined) price.gte = query.minPrice;
  if (query.maxPrice !== undefined) price.lte = query.maxPrice;
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  if (query.ids) where.id = { in: query.ids };

  return where;
}

// ?sort=price&order=asc эсвэл ?sort=-price (desc), ?sort=price (asc)
// sort-ийн зөвшөөрөгдсөн утгыг schema шалгасан
function buildOrderBy(query) {
  let sort = query.sort ?? "createdAt";
  let order = query.order ?? (query.sort ? "asc" : "desc");

  if (sort.startsWith("-")) {
    sort = sort.slice(1);
    order = "desc";
  }
  // id-аар хоёрдогч эрэмбэ: утга тэнцүү үед дараалал тогтвортой байж,
  // хуудас солиход ном давтагдахгүй / алга болохгүй
  return [{ [sort]: order }, { id: order }];
}

// GET /books — шүүлтүүр, эрэмбэлэлт, хуудаслалттай
export async function getBooks(req, res) {
  const query = req.valid.query;
  const paging = getPaging(query);
  const where = buildWhere(query);

  // findMany ба count ижил where-тэй, зэрэг явуулна
  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: buildOrderBy(query),
      skip: paging.skip,
      take: paging.limit,
      include: { author: true },
    }),
    prisma.book.count({ where }),
  ]);

  res.json({ data: books, meta: buildMeta(paging, total) });
}

// GET /books/search?q=
export async function searchBooks(req, res) {
  const q = req.valid.query.q ?? "";
  const books = await prisma.book.findMany({
    where: { title: { contains: q, mode: "insensitive" } },
    include: { author: true },
  });
  res.json({ count: books.length, data: books });
}

// GET /books/:id
export async function getBook(req, res) {
  const book = await prisma.book.findUnique({
    where: { id: req.valid.params.id },
    include: { author: true },
  });
  if (!book) {
    return res.status(404).json({ message: "Ном олдсонгүй" });
  }
  res.json(book);
}

// POST /books
export async function createBook(req, res) {
  try {
    const book = await prisma.book.create({ data: req.valid.body });
    res.status(201).json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
    }
    throw err;
  }
}

// PATCH /books/:id
export async function updateBook(req, res) {
  try {
    const book = await prisma.book.update({
      where: { id: req.valid.params.id },
      data: req.valid.body,
    });
    res.json(book);
  } catch (err) {
    if (err.code === "P2003") {
      return res.status(400).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Ном олдсонгүй" });
    }
    throw err;
  }
}

// DELETE /books/:id (сэтгэгдлүүд нь хамт устна — onDelete: Cascade)
export async function deleteBook(req, res) {
  try {
    await prisma.book.delete({ where: { id: req.valid.params.id } });
    res.status(204).end();
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Ном олдсонгүй" });
    }
    throw err;
  }
}
