import { Prisma } from "@prisma/client";

// catch (err) дахь err нь unknown тул code-ыг уншихын өмнө төрлийг нь шалгана.
// P2002: unique давхардсан, P2003: foreign key олдсонгүй, P2025: мөр олдсонгүй
export function isPrismaError(err: unknown, code: string): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}
