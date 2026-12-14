-- CreateTable
CREATE TABLE "Author" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,

    CONSTRAINT "Author_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Author_email_key" ON "Author"("email");

-- Хуучин номуудыг алдахгүйн тулд: зохиолчгүй ном байвал "Тодорхойгүй" зохиолчид онооно
ALTER TABLE "Book" ADD COLUMN "authorId" INTEGER;

INSERT INTO "Author" ("name", "email")
SELECT 'Тодорхойгүй', 'unknown@mail.mn'
WHERE EXISTS (SELECT 1 FROM "Book");

UPDATE "Book" SET "authorId" = (SELECT "id" FROM "Author" WHERE "email" = 'unknown@mail.mn');

ALTER TABLE "Book" ALTER COLUMN "authorId" SET NOT NULL;

-- Хуучин author (текст) багана — бүгд хоосон байсан
ALTER TABLE "Book" DROP COLUMN "author";

-- AddForeignKey
ALTER TABLE "Book" ADD CONSTRAINT "Book_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Author"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
