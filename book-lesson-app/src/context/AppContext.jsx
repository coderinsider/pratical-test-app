import { createContext, useContext, useState, useCallback } from "react";
import { extractLessons } from "../services/lessonService";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [selectedBook, setSelectedBook] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const selectBook = useCallback(async (book) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await extractLessons(book);
      setSelectedBook(result.book);
      setLessons(result.lessons);
    } catch (err) {
      setError(err.message);
      setSelectedBook(null);
      setLessons([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedBook(null);
    setLessons([]);
    setError(null);
  }, []);

  const value = {
    selectedBook,
    lessons,
    isLoading,
    error,
    selectBook,
    clearSelection,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
