import { z } from "zod";

// Query-д "?authorId=" гэх мэт хоосон утга ирвэл байхгүйтэй адил үзнэ
const emptyToUndefined = (v: unknown) => (v === "" ? undefined : v);

// Query, params нь үргэлж string тул coerce хэрэгтэй ("5" → 5)
export const queryInt = (name: string) =>
  z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ invalid_type_error: `${name} тоо байх ёстой` })
      .int(`${name} бүхэл тоо байх ёстой`)
      .optional()
  );

export const queryString = z.preprocess(
  emptyToUndefined,
  z.string().trim().optional()
);

// /:id route бүрт
export const idParams = z.object({
  id: z.coerce
    .number({ invalid_type_error: "id тоо байх ёстой" })
    .int("id бүхэл тоо байх ёстой")
    .positive("id эерэг тоо байх ёстой"),
});

// Хуудаслалт: limit 50-аас их бол 400
export const pagingQuery = {
  page: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ invalid_type_error: "page тоо байх ёстой" })
      .int("page бүхэл тоо байх ёстой")
      .min(1, "page 1-ээс багагүй")
      .default(1)
  ),
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ invalid_type_error: "limit тоо байх ёстой" })
      .int("limit бүхэл тоо байх ёстой")
      .min(1, "limit 1-ээс багагүй")
      .max(50, "limit 50-аас ихгүй")
      .default(10)
  ),
};

// Body нь JSON object байх ёстой
export const bodyObject = {
  required_error: "Body хоосон байна",
  invalid_type_error: "Body JSON object байх ёстой",
};

export type IdParams = z.infer<typeof idParams>;
