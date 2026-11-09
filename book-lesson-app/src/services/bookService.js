const OPEN_LIBRARY_API = "https://openlibrary.org/search.json";

export async function searchBooks(query) {
  if (!query.trim()) return [];

  const url = `${OPEN_LIBRARY_API}?q=${encodeURIComponent(query)}&limit=8&fields=key,title,author_name,subject,first_sentence,cover_i`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Failed to search books");
  }

  const data = await res.json();

  if (!data.docs || data.docs.length === 0) return [];

  return data.docs.map((doc) => ({
    id: doc.key,
    title: doc.title || "Untitled",
    author: (doc.author_name || []).join(", ") || "Unknown Author",
    genre: (doc.subject || ["General"])[0],
    description: doc.first_sentence?.[0] || "No description available.",
    coverImage: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : null,
    coverColor: "#3B82F6",
  }));
}
