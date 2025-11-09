import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

// GET - Obtener todos los libros de un autor específico
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Verificar que el autor existe
    const { id } = await context.params

    const author = await prisma.author.findUnique({
      where: { id },
      include: { books: true }
    })

    if (!author) {
      return NextResponse.json(
        { error: 'Autor no encontrado' },
        { status: 404 }
      )
    }

    // Obtener los libros del autor
    const books = await prisma.book.findMany({
      where: { authorId: id },
      orderBy: {
        publishedYear: 'desc'
      }
    })

    return NextResponse.json({
      author: {
        id: author.id,
        name: author.name
      },
      totalBooks: books.length,
      books
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al obtener libros del autor' },
      { status: 500 }
    )
  }
}