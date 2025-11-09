"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Author = {
  id: string;
  name: string;
  email: string;
  bio?: string;
  nationality?: string;
  birthYear?: number;
};

type Book = {
  id: string;
  title: string;
  publishedYear?: number;
  genre?: string;
  pages?: number;
};

type Stats = {
  totalBooks: number;
  firstBook: { title: string; year: number } | null;
  latestBook: { title: string; year: number } | null;
  averagePages: number;
  genres: string[];
  longestBook: { title: string; pages?: number } | null;
  shortestBook: { title: string; pages?: number } | null;
};

export default function AuthorDetailPage() {
  const params = useParams();
  const authorId = params.id;

  const [author, setAuthor] = useState<Author | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [editing, setEditing] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
    nationality: "",
    birthYear: "",
  });

  // Fetch author info
  const fetchAuthor = async () => {
    const res = await fetch(`/api/authors/${authorId}`);
    const data = await res.json();
    setAuthor(data);
    setFormData({
      name: data.name || "",
      email: data.email || "",
      bio: data.bio || "",
      nationality: data.nationality || "",
      birthYear: data.birthYear ? String(data.birthYear) : "",
    });
  };

  // Fetch author statistics
  const fetchStats = async () => {
    const res = await fetch(`/api/authors/${authorId}/stats`);
    const data = await res.json();
    setStats(data);
  };

  // Fetch books
  const fetchBooks = async () => {
    const res = await fetch(`/api/authors/${authorId}/books`);
    const data = await res.json();
    setBooks(data.books);
  };

  useEffect(() => {
    fetchAuthor();
    fetchStats();
    fetchBooks();
  }, [authorId]);

  // Update author
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/authors/${authorId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        bio: formData.bio,
        nationality: formData.nationality,
        birthYear: formData.birthYear ? parseInt(formData.birthYear) : null,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      alert("Autor actualizado");
      setEditing(false);
      fetchAuthor();
    } else {
      alert("Error: " + data.error);
    }
  };

  // Crear libro nuevo
  const handleAddBook = () => {
    const title = prompt("Título del libro:");
    if (!title) return;
    fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        authorId,
      }),
    })
      .then((res) => res.json())
      .then(() => {
        fetchBooks();
        fetchStats();
      });
  };

  if (!author) return <p>Cargando autor...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">{author.name}</h1>

      {/* Información del autor */}
      <div className="mb-4 border p-4 rounded">
        <h2 className="font-bold mb-2">Información</h2>
        {editing ? (
          <form onSubmit={handleUpdate} className="flex flex-col gap-2">
            <input
              className="border px-2 py-1"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nombre"
            />
            <input
              className="border px-2 py-1"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Email"
            />
            <input
              className="border px-2 py-1"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Bio"
            />
            <input
              className="border px-2 py-1"
              value={formData.nationality}
              onChange={(e) =>
                setFormData({ ...formData, nationality: e.target.value })
              }
              placeholder="Nacionalidad"
            />
            <input
              type="number"
              className="border px-2 py-1"
              value={formData.birthYear}
              onChange={(e) => setFormData({ ...formData, birthYear: e.target.value })}
              placeholder="Año de nacimiento"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-green-500 text-white px-4 py-2 rounded"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-1">
            <p>Email: {author.email}</p>
            <p>Bio: {author.bio || "-"}</p>
            <p>Nacionalidad: {author.nationality || "-"}</p>
            <p>Año de nacimiento: {author.birthYear || "-"}</p>
            <button
              onClick={() => setEditing(true)}
              className="bg-yellow-400 text-white px-4 py-2 rounded mt-2"
            >
              Editar Autor
            </button>
          </div>
        )}
      </div>

      {/* Estadísticas */}
      {stats && (
        <div className="mb-4 border p-4 rounded">
          <h2 className="font-bold mb-2">Estadísticas</h2>
          <p>Total libros: {stats.totalBooks}</p>
          <p>
            Primer libro: {stats.firstBook?.title || "-"} ({stats.firstBook?.year || "-"})
          </p>
          <p>
            Último libro: {stats.latestBook?.title || "-"} (
            {stats.latestBook?.year || "-"})
          </p>
          <p>Páginas promedio: {stats.averagePages}</p>
          <p>Géneros: {stats?.genres?.length ? stats.genres.join(", ") : "-"}</p>
          <p>
            Libro más largo: {stats.longestBook?.title || "-"} (
            {stats.longestBook?.pages || "-"} páginas)
          </p>
          <p>
            Libro más corto: {stats.shortestBook?.title || "-"} (
            {stats.shortestBook?.pages || "-"} páginas)
          </p>
        </div>
      )}

      {/* Lista de libros */}
      <div className="mb-4 border p-4 rounded">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-bold">Libros del autor</h2>
          <button
            onClick={handleAddBook}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Agregar libro
          </button>
        </div>
        {books && books.length === 0 ? (
            <p>No hay libros.</p>
            ) : (
            <ul className="list-disc pl-5">
                {books?.map(book => (
                <li key={book.id}>{book.title}</li>
                ))}
            </ul>
        )}
      </div>
    </div>
  );
}
