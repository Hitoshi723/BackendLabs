import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { getPaging, buildMeta } from "../utils/paging.js";
import { isPrismaError } from "../utils/prismaError.js";
import type { BookListQuery, CreateBook, SearchQuery, UpdateBook } from "../schemas/book.js";
import type { IdParams } from "../schemas/common.js";

// query нь validate-ээр шалгагдсан (тоо нь тоо, available нь boolean, ids нь массив)
function buildWhere(query: BookListQuery): Prisma.BookWhereInput {
  const where: Prisma.BookWhereInput = {};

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

  const price: Prisma.IntFilter = {};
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
type SortField = "title" | "price" | "createdAt";

function buildOrderBy(query: BookListQuery): Prisma.BookOrderByWithRelationInput[] {
  const sort = query.sort ?? "createdAt";
  const isDesc = sort.startsWith("-");
  const field = (isDesc ? sort.slice(1) : sort) as SortField;
  const order = isDesc ? "desc" : (query.order ?? (query.sort ? "asc" : "desc"));

  const primary: Prisma.BookOrderByWithRelationInput = {};
  primary[field] = order;
  // id-аар хоёрдогч эрэмбэ: утга тэнцүү үед дараалал тогтвортой байж,
  // хуудас солиход ном давтагдахгүй / алга болохгүй
  return [primary, { id: order }];
}

// GET /books — шүүлтүүр, эрэмбэлэлт, хуудаслалттай
export async function getBooks(req: Request, res: Response) {
  const query = req.valid!.query as BookListQuery;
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
export async function searchBooks(req: Request, res: Response) {
  const q = (req.valid!.query as SearchQuery).q ?? "";
  const books = await prisma.book.findMany({
    where: { title: { contains: q, mode: "insensitive" } },
    include: { author: true },
  });
  res.json({ count: books.length, data: books });
}

// GET /books/:id
export async function getBook(req: Request, res: Response) {
  const book = await prisma.book.findUnique({
    where: { id: (req.valid!.params as IdParams).id },
    include: { author: true },
  });
  if (!book) {
    res.status(404).json({ message: "Ном олдсонгүй" });
    return;
  }
  res.json(book);
}

// POST /books
export async function createBook(req: Request, res: Response) {
  try {
    const body = req.valid!.body as CreateBook;
    const book = await prisma.book.create({ data: body });
    res.status(201).json(book);
  } catch (err) {
    if (isPrismaError(err, "P2003")) {
      res.status(400).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
      return;
    }
    throw err;
  }
}

// PATCH /books/:id
export async function updateBook(req: Request, res: Response) {
  try {
    const book = await prisma.book.update({
      where: { id: (req.valid!.params as IdParams).id },
      data: req.valid!.body as UpdateBook,
    });
    res.json(book);
  } catch (err) {
    if (isPrismaError(err, "P2003")) {
      res.status(400).json({ message: "Зохиолч олдсонгүй", field: "authorId" });
      return;
    }
    if (isPrismaError(err, "P2025")) {
      res.status(404).json({ message: "Ном олдсонгүй" });
      return;
    }
    throw err;
  }
}

// DELETE /books/:id (сэтгэгдлүүд нь хамт устна — onDelete: Cascade)
export async function deleteBook(req: Request, res: Response) {
  try {
    await prisma.book.delete({ where: { id: (req.valid!.params as IdParams).id } });
    res.status(204).end();
  } catch (err) {
    if (isPrismaError(err, "P2025")) {
      res.status(404).json({ message: "Ном олдсонгүй" });
      return;
    }
    throw err;
  }
}
