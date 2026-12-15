import type { NextFunction, Request, Response } from "express";

// body-parser (type, status) болон бидний шидсэн алдааны талбарууд
type HttpError = Error & { status?: number; type?: string };

export function notFound(req: Request, res: Response) {
  res.status(404).json({
    message: "Route not found",
    path: req.originalUrl,
  });
}

export function errorHandler(
  error: HttpError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // express.json() эвдэрсэн JSON уншиж чадаагүй
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ message: "Body-ийн JSON буруу байна", field: "" });
    return;
  }
  // Бидний шидсэн { status, message } алдаа (ж: ?authorId=abc → 400)
  if (error.status && error.status < 500) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({
    message: "Internal server error",
  });
}