"use client";

import { useEffect, useState } from "react";

type Author = {
  id: string;
  name: string;
};

type Book = {
  id: string;
  title: string;
  description: string;
  isbn: string;
  publishedYear?: number;
  genre?: string;
  pages?: number;
  authorId: string;
  author: Author;
};

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [filterAuthor, setFilterAuthor] = useState("");
  const [filterGenre, setFilterGenre] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Cargar autores y géneros
  useEffect(() => {
    const fetchAuthors = async () => {
      const res = await fetch("/api/authors");
      const data = await res.json();
      setAuthors(data);
    };

    const fetchGenres = async () => {
      const res = await fetch("/api/books");
      const data = await res.json();
      const uniqueGenres = Array.from(
        new Set(data.map((b: Book) => b.genre).filter(Boolean))
      );
      setGenres(uniqueGenres as string[]);
    };

    fetchAuthors();
    fetchGenres();
  }, []);

  // Cargar libros según filtros y búsqueda
  const fetchBooks = async () => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (filterAuthor) params.append("authorId", filterAuthor);
    if (filterGenre) params.append("genre", filterGenre);
    params.append("page", page.toString());
    params.append("limit", limit.toString());

    const res = await fetch(`/api/books/search?${params.toString()}`);
    const data = await res.json();
    setBooks(data.data);
  };

  useEffect(() => {
    fetchBooks();
  }, [search, filterAuthor, filterGenre, page]);

  // Eliminar libro
  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este libro?")) return;
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchBooks();
    } else {
      const err = await res.json();
      alert("Error: " + err.error);
    }
  };

  // Mostrar formulario de creación
  const handleCreate = () => {
    setEditingBook(null);
    setShowForm(true);
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Libros</h1>

      {/* Botón crear libro */}
      <button
        onClick={handleCreate}
        className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
      >
        Crear Libro
      </button>

      {/* Filtros y búsqueda */}
      <div className="flex gap-4 mb-4 flex-wrap">
        <input
          placeholder="Buscar por título..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <select
          value={filterAuthor}
          onChange={(e) => setFilterAuthor(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="">Todos los autores</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          value={filterGenre}
          onChange={(e) => setFilterGenre(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="">Todos los géneros</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla de libros */}
      <table className="w-full border-collapse border">
        <thead>
          <tr className="border-b">
            <th className="border px-2 py-1">Título</th>
            <th className="border px-2 py-1">Autor</th>
            <th className="border px-2 py-1">Género</th>
            <th className="border px-2 py-1">Año</th>
            <th className="border px-2 py-1">Páginas</th>
            <th className="border px-2 py-1">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book.id} className="border-b">
              <td className="border px-2 py-1">{book.title}</td>
              <td className="border px-2 py-1">{book.author.name}</td>
              <td className="border px-2 py-1">{book.genre}</td>
              <td className="border px-2 py-1">{book.publishedYear}</td>
              <td className="border px-2 py-1">{book.pages}</td>
              <td className="border px-2 py-1 flex gap-2">
                <button
                  onClick={() => {
                    setEditingBook(book);
                    setShowForm(true);
                  }}
                  className="bg-yellow-400 text-white px-2 py-1 rounded"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(book.id)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Formulario de creación/edición */}
      {showForm && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const bookData = {
              title: formData.get("title") as string,
              description: formData.get("description") as string,
              isbn: formData.get("isbn") as string,
              publishedYear: Number(formData.get("publishedYear")),
              genre: formData.get("genre") as string,
              pages: Number(formData.get("pages")),
              authorId: formData.get("authorId") as string,
            };

            const url = editingBook ? `/api/books/${editingBook.id}` : "/api/books";
            const method = editingBook ? "PUT" : "POST";

            const res = await fetch(url, {
              method,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(bookData),
            });

            const data = await res.json();
            if (res.ok) {
              alert(editingBook ? "Libro actualizado" : "Libro creado");
              setShowForm(false);
              setEditingBook(null);
              fetchBooks();
            } else {
              alert("Error: " + data.error);
            }
          }}
          className="border p-4 my-4"
        >
          <h2 className="font-bold mb-2">{editingBook ? "Editar Libro" : "Crear Libro"}</h2>
          <input
            name="title"
            defaultValue={editingBook?.title || ""}
            placeholder="Título"
            className="border px-2 py-1 mb-2 w-full"
          />
          <input
            name="description"
            defaultValue={editingBook?.description || ""}
            placeholder="Descripción"
            className="border px-2 py-1 mb-2 w-full"
          />
          <input
            name="isbn"
            defaultValue={editingBook?.isbn || ""}
            placeholder="ISBN"
            className="border px-2 py-1 mb-2 w-full"
          />
          <input
            name="publishedYear"
            defaultValue={editingBook?.publishedYear || ""}
            placeholder="Año"
            type="number"
            className="border px-2 py-1 mb-2 w-full"
          />
          <input
            name="genre"
            defaultValue={editingBook?.genre || ""}
            placeholder="Género"
            className="border px-2 py-1 mb-2 w-full"
          />
          <input
            name="pages"
            defaultValue={editingBook?.pages || ""}
            placeholder="Páginas"
            type="number"
            className="border px-2 py-1 mb-2 w-full"
          />
          <select
            name="authorId"
            defaultValue={editingBook?.authorId || ""}
            className="border px-2 py-1 mb-2 w-full"
          >
            <option value="">Selecciona un autor</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">
              {editingBook ? "Guardar cambios" : "Crear"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingBook(null);
              }}
              className="bg-gray-400 text-white px-4 py-2 rounded"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Paginación */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          className="border px-2 py-1 rounded"
        >
          Anterior
        </button>
        <span>Página {page}</span>
        <button
          onClick={() => setPage((p) => p + 1)}
          className="border px-2 py-1 rounded"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
