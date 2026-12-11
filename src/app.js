import express from "express";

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

app.get("/books/:id", (req, res) => {
  const id = Number(req.params.id);
  res.json({
    id,
    title: "Node.js Basics",
  });
});

// Гэрийн дасгал: 3 GET endpoint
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