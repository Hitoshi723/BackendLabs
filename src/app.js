import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import fs from "node:fs";
import booksRouter from "./routes/books.router.js";
import authorsRouter from "./routes/authors.router.js";
import { logger } from "./middlewares/logger.js";
import { notFound, errorHandler } from "./middlewares/error.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(logger);

// API баримт: http://localhost:3000/docs (route-уудаас, 404-өөс өмнө)
const spec = YAML.parse(
  fs.readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

app.use("/books", booksRouter);
app.use("/authors", authorsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});