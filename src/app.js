import express from "express";
import {
  getBooksFromDb,
  getBookOrThrow,
  searchByTitle,
} from "./books.js";
import {
  getAllUsers,
  findUserById,
} from "./users.js";

const app = express();
const PORT = 3000;

// Семинарын 4 route
app.get("/", (req, res) => {
  res.json({
    message: "Library API",
    version: "1.0.0",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
  });
});

app.get("/profile", (req, res) => {
  res.json({
    name: "Bat",
    role: "USER",
    email: "bat@example.com",
  });
});

// Семинар 2: /books (бүх ном + ?q= хайлт)
app.get("/books", async (req, res) => {
  const q = req.query.q;
  const dbBooks = await getBooksFromDb();

  if (q) {
    const matched = searchByTitle(String(q)).filter((book) =>
      dbBooks.some((dbBook) => dbBook.id === book.id)
    );
    return res.json(matched);
  }

  return res.json(dbBooks);
});

// Семинар 2: /books/:id (async + try/catch + 404)
app.get("/books/:id", async (req, res) => {
  try {
    await getBooksFromDb();
    const id = Number(req.params.id);
    const book = getBookOrThrow(id);
    return res.json(book);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
    });
  }
});

// Семинар 2 (Гэрийн даалгавар): /users ба /users/:id (password-гүй)
app.get("/users", (req, res) => {
  res.json(getAllUsers());
});

app.get("/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const user = findUserById(id);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  return res.json(user);
});

// Гэрийн дасгал (Семинар 1): 3 GET endpoint
app.get("/about", (req, res) => {
  res.status(200).json({
    project: "library-api-js",
    version: "1.0.0",
    author: "Student",
  });
});

app.get("/students", (req, res) => {
  res.status(200).json([
    { id: 1, name: "Bold" },
    { id: 2, name: "Suren" },
    { id: 3, name: "Nomin" },
  ]);
});

app.get("/courses", (req, res) => {
  res.status(200).json([
    { id: 1, code: "BED411", title: "Backend Development" },
    { id: 2, code: "CS302", title: "Database Systems" },
  ]);
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});