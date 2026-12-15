export function notFound(req, res) {
  res.status(404).json({
    message: "Route not found",
    path: req.originalUrl,
  });
}

export function errorHandler(error, req, res, next) {
  // express.json() эвдэрсэн JSON уншиж чадаагүй
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Body-ийн JSON буруу байна", field: "" });
  }
  // Бидний шидсэн { status, message } алдаа (ж: ?authorId=abc → 400)
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({
    message: "Internal server error",
  });
}