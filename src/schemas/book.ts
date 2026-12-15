import { z } from "zod";
import { bodyObject, pagingQuery, queryInt, queryString } from "./common.js";

const title = z
  .string({ required_error: "title заавал", invalid_type_error: "title текст байх ёстой" })
  .trim()
  .min(1, "title хоосон байна")
  .max(200, "title 200 тэмдэгтээс ихгүй");

const price = z
  .number({ required_error: "price заавал", invalid_type_error: "price тоо байх ёстой" })
  .int("price бүхэл тоо байх ёстой")
  .positive("price эерэг тоо байх ёстой");

const authorId = z
  .number({ required_error: "authorId заавал", invalid_type_error: "authorId тоо байх ёстой" })
  .int("authorId бүхэл тоо байх ёстой")
  .positive("authorId эерэг тоо байх ёстой");

const isAvailable = z.boolean({ invalid_type_error: "isAvailable true/false байх ёстой" });

// POST /books — илүү талбар (id гэх мэт) ирвэл .strict() 400 өгнө
export const createBookSchema = z
  .object({ title, price, authorId, isAvailable: isAvailable.optional() }, bodyObject)
  .strict();

// PATCH /books/:id — бүх талбар заавал биш, гэхдээ ядаж нэг байх ёстой
export const updateBookSchema = createBookSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Өөрчлөх талбар алга");

// POST /authors/:id/books — authorId-г URL-аас авна
export const authorBookSchema = createBookSchema.omit({ authorId: true });

// GET /books query
export const bookListQuerySchema = z
  .object({
    ...pagingQuery,
    sort: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z
        .enum(["title", "price", "createdAt", "-title", "-price", "-createdAt"], {
          errorMap: () => ({ message: "sort нь title, price, createdAt (урдаа - тавьж болно)" }),
        })
        .optional()
    ),
    order: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.enum(["asc", "desc"], { errorMap: () => ({ message: "order нь asc эсвэл desc" }) }).optional()
    ),
    q: queryString,
    author: queryString,
    authorId: queryInt("authorId").refine((v) => v === undefined || v > 0, "authorId эерэг тоо байх ёстой"),
    available: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z
        .enum(["true", "false"], { errorMap: () => ({ message: "available нь true эсвэл false" }) })
        .transform((v) => v === "true")
        .optional()
    ),
    minPrice: queryInt("minPrice"),
    maxPrice: queryInt("maxPrice"),
    ids: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z
        .string()
        .regex(/^\d+(,\d+)*$/, "ids жишээ нь: 1,3,5")
        .transform((s) => s.split(",").map(Number))
        .optional()
    ),
  })
  .refine(
    (q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice,
    { message: "minPrice нь maxPrice-аас их байж болохгүй", path: ["minPrice"] }
  );

// GET /books/search
export const searchQuerySchema = z.object({ q: queryString });

export type CreateBook = z.infer<typeof createBookSchema>;
export type UpdateBook = z.infer<typeof updateBookSchema>;
export type AuthorBook = z.infer<typeof authorBookSchema>;
export type BookListQuery = z.infer<typeof bookListQuerySchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
