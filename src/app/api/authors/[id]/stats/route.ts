import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    // Obtener el ID del autor desde params
    const { params } = context;
    const resolvedParams = await params;
    const authorId = resolvedParams.id;

    if (!authorId) {
      return NextResponse.json(
        { error: "ID de autor no proporcionado" },
        { status: 400 }
      );
    }

    // Buscar autor con todos sus libros
    const author = await prisma.author.findUnique({
      where: { id: authorId },
      include: { books: true },
    });

    if (!author) {
      return NextResponse.json({ error: "Autor no encontrado" }, { status: 404 });
    }

    const books = author.books;

    if (books.length === 0) {
      return NextResponse.json({
        authorId: author.id,
        authorName: author.name,
        totalBooks: 0,
        firstBook: null,
        latestBook: null,
        averagePages: 0,
        genres: [],
        longestBook: null,
        shortestBook: null,
      });
    }

    // Tipado de libros usando Prisma
    type Book = typeof books[number];

    const totalBooks = books.length;

    const firstBook = books.reduce((prev: Book, curr: Book) =>
      (curr.publishedYear ?? 0) < (prev.publishedYear ?? 0) ? curr : prev
    );

    const latestBook = books.reduce((prev: Book, curr: Book) =>
      (curr.publishedYear ?? 0) > (prev.publishedYear ?? 0) ? curr : prev
    );

    const averagePages =
      books.reduce((sum: number, book: Book) => sum + (book.pages ?? 0), 0) /
      totalBooks;

    const genres = [...new Set(books.map((book: Book) => book.genre ?? ""))].filter(
      (g) => g !== ""
    );

    const longestBook = books.reduce((prev: Book, curr: Book) =>
      (curr.pages ?? 0) > (prev.pages ?? 0) ? curr : prev
    );

    const shortestBook = books.reduce((prev: Book, curr: Book) =>
      (curr.pages ?? 0) < (prev.pages ?? 0) ? curr : prev
    );

    // Retornar estadísticas
    return NextResponse.json({
      authorId: author.id,
      authorName: author.name,
      totalBooks,
      firstBook: {
        title: firstBook.title,
        year: firstBook.publishedYear,
      },
      latestBook: {
        title: latestBook.title,
        year: latestBook.publishedYear,
      },
      averagePages: Math.round(averagePages),
      genres,
      longestBook: {
        title: longestBook.title,
        pages: longestBook.pages,
      },
      shortestBook: {
        title: shortestBook.title,
        pages: shortestBook.pages,
      },
    });
  } catch (error) {
    console.error("Error al obtener estadísticas del autor:", error);
    return NextResponse.json(
      { error: "Error al obtener estadísticas del autor" },
      { status: 500 }
    );
  }
}
