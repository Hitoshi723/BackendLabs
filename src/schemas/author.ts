import { z } from "zod";
import { bodyObject, pagingQuery, queryString } from "./common.js";

export const createAuthorSchema = z
  .object(
    {
      name: z
        .string({ required_error: "name заавал", invalid_type_error: "name текст байх ёстой" })
        .trim()
        .min(1, "name хоосон байна")
        .max(100, "name 100 тэмдэгтээс ихгүй"),
      email: z
        .string({ required_error: "email заавал", invalid_type_error: "email текст байх ёстой" })
        .trim()
        .toLowerCase()
        .email("email буруу хэлбэртэй байна"),
    },
    bodyObject
  )
  .strict();

export const updateAuthorSchema = createAuthorSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Өөрчлөх талбар алга");

export const authorListQuerySchema = z.object({ ...pagingQuery, q: queryString });

export type CreateAuthor = z.infer<typeof createAuthorSchema>;
export type UpdateAuthor = z.infer<typeof updateAuthorSchema>;
export type AuthorListQuery = z.infer<typeof authorListQuerySchema>;
