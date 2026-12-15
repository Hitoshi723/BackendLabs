import { z } from "zod";
import { bodyObject } from "./common.js";

export const createReviewSchema = z
  .object(
    {
      rating: z
        .number({ required_error: "rating заавал", invalid_type_error: "rating тоо байх ёстой" })
        .int("rating бүхэл тоо байх ёстой")
        .min(1, "rating 1-5 байх ёстой")
        .max(5, "rating 1-5 байх ёстой"),
      comment: z
        .string({ invalid_type_error: "comment текст байх ёстой" })
        .trim()
        .max(1000, "comment 1000 тэмдэгтээс ихгүй")
        .optional(),
    },
    bodyObject
  )
  .strict();

export type CreateReview = z.infer<typeof createReviewSchema>;
