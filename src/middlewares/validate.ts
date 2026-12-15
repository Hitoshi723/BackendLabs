import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";

type Source = "body" | "query" | "params";
type Schema = z.ZodType<unknown, z.ZodTypeDef, unknown>;

// schema-аар req[source]-ийг шалгана. Буруу бол 400 { message, field }.
// Зөв бол цэвэрлэсэн утгыг req.valid[source]-д хийнэ
// (Express 5-д req.query-г дахин бичих боломжгүй тул тусдаа хадгална).
export const validate =
  (schema: Schema, source: Source = "body") =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const issue = result.error.issues[0];
      // .strict()-ийн илүү талбар (жишээ нь POST /books-д id)
      if (issue.code === "unrecognized_keys") {
        res.status(400).json({
          message: `Зөвшөөрөгдөөгүй талбар: ${issue.keys.join(", ")}`,
          field: issue.keys.join(","),
        });
        return;
      }
      res.status(400).json({
        message: issue.message,
        field: issue.path.join("."),
      });
      return;
    }
    req.valid = { ...req.valid, [source]: result.data };
    next();
  };
