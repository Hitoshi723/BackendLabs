import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../db.js";
import { getPaging, buildMeta } from "../utils/paging.js";
import { isPrismaError } from "../utils/prismaError.js";
import type { AuthorListQuery, CreateAuthor, UpdateAuthor } from "../schemas/author.js";
import type { AuthorBook } from "../schemas/book.js";
import type { IdParams } from "../schemas/common.js";

// GET /authors — номын тоо, ?q= хайлт, хуудаслалттай
export async function getAuthors(req: Request, res: Response) {
  const query = req.valid!.query as AuthorListQuery;
  const where: Prisma.AuthorWhereInput = {};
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
export async function getAuthor(req: Request, res: Response) {
  const author = await prisma.author.findUnique({ where: { id: (req.valid!.params as IdParams).id } });
  if (!author) {
    res.status(404).json({ message: "Зохиолч олдсонгүй" });
    return;
  }
  res.json(author);
}

// POST /authors
export async function createAuthor(req: Request, res: Response) {
  try {
    const body = req.valid!.body as CreateAuthor;
    const author = await prisma.author.create({ data: body });
    res.status(201).json(author);
  } catch (err) {
    if (isPrismaError(err, "P2002")) {
      res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
      return;
    }
    throw err;
  }
}

// PATCH /authors/:id
export async function updateAuthor(req: Request, res: Response) {
  try {
    const author = await prisma.author.update({
      where: { id: (req.valid!.params as IdParams).id },
      data: req.valid!.body as UpdateAuthor,
    });
    res.json(author);
  } catch (err) {
    if (isPrismaError(err, "P2002")) {
      res.status(409).json({ message: "Энэ email бүртгэлтэй байна", field: "email" });
      return;
    }
    if (isPrismaError(err, "P2025")) {
      res.status(404).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    throw err;
  }
}

// DELETE /authors/:id — номтой бол 409
export async function deleteAuthor(req: Request, res: Response) {
  const id = (req.valid!.params as IdParams).id;
  const author = await prisma.author.findUnique({
    where: { id },
    include: { _count: { select: { books: true } } },
  });
  if (!author) {
    res.status(404).json({ message: "Зохиолч олдсонгүй" });
    return;
  }
  if (author._count.books > 0) {
    res.status(409).json({ message: "Зохиолч номтой тул устгах боломжгүй" });
    return;
  }

  await prisma.author.delete({ where: { id } });
  res.status(204).end();
}

// GET /authors/:id/books
export async function getAuthorBooks(req: Request, res: Response) {
  const author = await prisma.author.findUnique({
    where: { id: (req.valid!.params as IdParams).id },
    include: { books: true },
  });
  if (!author) {
    res.status(404).json({ message: "Зохиолч олдсонгүй" });
    return;
  }
  res.json(author.books);
}

// POST /authors/:id/books — authorId-г URL-аас авна
export async function createAuthorBook(req: Request, res: Response) {
  try {
    const book = await prisma.book.create({
      data: { ...(req.valid!.body as AuthorBook), authorId: (req.valid!.params as IdParams).id },
    });
    res.status(201).json(book);
  } catch (err) {
    if (isPrismaError(err, "P2003")) {
      res.status(404).json({ message: "Зохиолч олдсонгүй" });
      return;
    }
    throw err;
  }
}
