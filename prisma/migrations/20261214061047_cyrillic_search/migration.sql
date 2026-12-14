-- Database "C" locale-тай тул ILIKE кирилл үсгийг том/жижиг ялгаж байсан.
-- Хайлт хийдэг багануудыг Монгол ICU collation болгоно (өгөгдөл өөрчлөгдөхгүй).
ALTER TABLE "Book"   ALTER COLUMN "title" TYPE TEXT COLLATE "mn-x-icu";
ALTER TABLE "Author" ALTER COLUMN "name"  TYPE TEXT COLLATE "mn-x-icu";
ALTER TABLE "Author" ALTER COLUMN "email" TYPE TEXT COLLATE "mn-x-icu";
