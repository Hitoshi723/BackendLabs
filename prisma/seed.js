import { prisma } from "../src/db.js";

// upsert: хоёр удаа ажиллуулсан ч email @unique алдаа гарахгүй
const bat = await prisma.author.upsert({
  where: { email: "bat@mail.mn" },
  update: {},
  create: { name: "Бат", email: "bat@mail.mn" },
});
const saraa = await prisma.author.upsert({
  where: { email: "saraa@mail.mn" },
  update: {},
  create: { name: "Сараа", email: "saraa@mail.mn" },
});

const books = [
  { title: "Node.js Basics", price: 45000, authorId: bat.id },
  { title: "Express in Action", price: 52000, authorId: bat.id },
  { title: "SQL for Kids", price: 30000, authorId: saraa.id },
  { title: "Prisma Guide", price: 38000, authorId: saraa.id },
];

// Аль хэдийн байгаа номыг дахин нэмэхгүй
for (const book of books) {
  const exists = await prisma.book.findFirst({ where: { title: book.title } });
  if (!exists) await prisma.book.create({ data: book });
}

console.log("Seed дууслаа:", bat.name, saraa.name);
await prisma.$disconnect();
