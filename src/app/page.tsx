"use client"

import { useEffect, useState } from "react"

type Author = {
  id: string
  name: string
  email: string
  bio?: string
  nationality?: string
  birthYear?: number
  _count?: { books: number }
}

type Book = {
  id: string
  title: string
  publishedYear?: number
}

export default function Page() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [books, setBooks] = useState<Book[]>([])
  const [showBooks, setShowBooks] = useState(false)
  const [booksAuthorName, setBooksAuthorName] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [editingAuthorId, setEditingAuthorId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [stats, setStats] = useState<any>(null)

  const fetchAuthors = async () => {
    const res = await fetch("/api/authors")
    const data = await res.json()
    setAuthors(data)
  }

  useEffect(() => {
    fetchAuthors()
  }, [])

  const handleCreate = async () => {
    if (!name || !email) return alert("Nombre y email son requeridos")
    const res = await fetch("/api/authors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    })
    if (res.ok) {
      setName("")
      setEmail("")
      fetchAuthors()
    } else {
      const err = await res.json()
      alert(err.error || "Error al crear autor")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar autor?")) return
    const res = await fetch(`/api/authors/${id}`, { method: "DELETE" })
    if (res.ok) fetchAuthors()
    else {
      const err = await res.json()
      alert(err.error || "Error al eliminar autor")
    }
  }

  const handleEdit = (author: Author) => {
    setEditingAuthorId(author.id)
    setEditName(author.name)
    setEditEmail(author.email)
  }

  const handleSaveEdit = async (id: string) => {
    const res = await fetch(`/api/authors/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, email: editEmail }),
    })
    if (res.ok) {
      setEditingAuthorId(null)
      fetchAuthors()
    } else {
      const err = await res.json()
      alert(err.error || "Error al actualizar autor")
    }
  }

  const handleViewStats = async (id: string) => {
    const res = await fetch(`/api/authors/${id}/stats`)
    if (res.ok) {
      const data = await res.json()
      setStats(data)
    } else {
      const err = await res.json()
      alert(err.error || "Error al obtener estadísticas")
    }
  }

  const handleViewBooks = async (id: string) => {
    const res = await fetch(`/api/authors/${id}/books`)
    if (res.ok) {
      const data = await res.json()
      setBooks(data.books)
      setBooksAuthorName(data.author.name)
      setShowBooks(true)
    } else {
      const err = await res.json()
      alert(err.error || "Error al obtener libros")
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard de Autores</h1>

      <div className="mb-6 space-x-2">
        <input
          type="text"
          placeholder="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border px-2 py-1"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border px-2 py-1"
        />
        <button
          onClick={handleCreate}
          className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600"
        >
          Crear Autor
        </button>
      </div>

      <table className="border-collapse border w-full">
        <thead>
          <tr>
            <th className="border px-2 py-1">Nombre</th>
            <th className="border px-2 py-1">Email</th>
            <th className="border px-2 py-1">Libros</th>
            <th className="border px-2 py-1">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {authors.map((author) => (
            <tr key={author.id}>
              <td className="border px-2 py-1">{author.name}</td>
              <td className="border px-2 py-1">{author.email}</td>
              <td className="border px-2 py-1">{author._count?.books || 0}</td>
              <td className="border px-2 py-1 space-x-1">
                {editingAuthorId === author.id ? (
                  <>
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="border px-1 py-0.5 mr-1"
                    />
                    <input
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="border px-1 py-0.5 mr-1"
                    />
                    <button
                      onClick={() => handleSaveEdit(author.id)}
                      className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                    >
                      Guardar
                    </button>
                    <button
                      onClick={() => setEditingAuthorId(null)}
                      className="bg-gray-400 text-white px-2 py-1 rounded hover:bg-gray-500"
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleEdit(author)}
                      className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(author.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      Eliminar
                    </button>
                    <button
                      onClick={() => handleViewStats(author.id)}
                      className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                    >
                      Stats
                    </button>
                    <button
                      onClick={() => handleViewBooks(author.id)}
                      className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
                    >
                      Libros
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal de libros */}
      {showBooks && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-black p-4 rounded w-96">
            <h2 className="text-xl font-bold mb-2">Libros de {booksAuthorName}</h2>
            <ul className="list-disc pl-5 max-h-64 overflow-y-auto">
              {books.map((book) => (
                <li key={book.id}>
                  {book.title} ({book.publishedYear || "s/a"})
                </li>
              ))}
            </ul>
            <button
              onClick={() => setShowBooks(false)}
              className="mt-3 bg-gray-500 text-white px-4 py-1 rounded hover:bg-gray-600"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {stats && (
        <div className="mt-6 p-4 border rounded bg-black-50">
          <h2 className="text-xl font-bold mb-2">Estadísticas de {stats.authorName}</h2>
          <p>Total de libros: {stats.totalBooks}</p>
          <p>
            Primer libro: {stats.firstBook?.title} ({stats.firstBook?.year})
          </p>
          <p>
            Último libro: {stats.latestBook?.title} ({stats.latestBook?.year})
          </p>
          <p>Páginas promedio: {stats.averagePages}</p>
          <p>Géneros: {stats.genres.join(", ")}</p>
          <p>
            Libro más largo: {stats.longestBook?.title} ({stats.longestBook?.pages} páginas)
          </p>
          <p>
            Libro más corto: {stats.shortestBook?.title} ({stats.shortestBook?.pages} páginas)
          </p>
        </div>
      )}
    </div>
  )
}
