import { useState, useCallback, useRef } from "react";
import { searchBooks } from "../services/bookService";

export function useBookSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef(null);

  const search = useCallback((searchTerm) => {
    setQuery(searchTerm);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!searchTerm.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    debounceRef.current = setTimeout(async () => {
      try {
        const books = await searchBooks(searchTerm);
        setResults(books);
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 500);
  }, []);

  const clear = useCallback(() => {
    setQuery("");
    setResults([]);
    setIsSearching(false);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  }, []);

  return { query, results, isSearching, search, clear };
}
