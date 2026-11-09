import { useState, useCallback } from "react";
import { useApp } from "../../context/AppContext";
import { useBookSearch } from "../../hooks/useBookSearch";
import { useCalendar } from "../../hooks/useCalendar";
import DenseSearch from "./components/DenseSearch";
import DenseSidebar from "./components/DenseSidebar";
import DenseCalendarWeek from "./components/DenseCalendarWeek";
import DenseLessonGrid from "./components/DenseLessonGrid";
import DenseStatsBar from "./components/DenseStatsBar";

export default function DenseLayout() {
  const {
    selectedBook,
    lessons,
    isLoading,
    error,
    selectBook,
    clearSelection,
  } = useApp();
  const { query, results, isSearching, search, clear } = useBookSearch();
  const calendarDays = useCalendar(lessons);
  const [completedLessons, setCompletedLessons] = useState(new Set());

  const handleToggleLesson = useCallback((lessonId) => {
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) {
        next.delete(lessonId);
      } else {
        next.add(lessonId);
      }
      return next;
    });
  }, []);

  const handleSelect = useCallback(
    (book) => {
      selectBook(book);
      clear();
      setCompletedLessons(new Set());
    },
    [selectBook, clear],
  );

  const handleClear = useCallback(() => {
    clear();
    clearSelection();
    setCompletedLessons(new Set());
  }, [clear, clearSelection]);

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 p-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="h-10 bg-slate-800 rounded-lg animate-pulse" />
          <div className="flex gap-6">
            <div className="w-80 shrink-0 space-y-4">
              <div className="h-48 bg-slate-800 rounded-lg animate-pulse" />
              <div className="h-64 bg-slate-800 rounded-lg animate-pulse" />
              <div className="h-32 bg-slate-800 rounded-lg animate-pulse" />
            </div>
            <div className="flex-1 space-y-4">
              <div className="grid grid-cols-4 gap-3">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-16 bg-slate-800 rounded-lg animate-pulse"
                  />
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-slate-800 rounded-lg animate-pulse"
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-40 bg-slate-800 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Search Bar */}
        <header className="flex items-center gap-4">
          <DenseSearch
            query={query}
            results={results}
            isSearching={isSearching}
            onSearch={search}
            onSelect={handleSelect}
            onClear={handleClear}
          />
          {selectedBook && (
            <button
              onClick={handleClear}
              className="shrink-0 text-xs text-slate-400 hover:text-slate-200 border border-slate-600 rounded-md px-3 py-2"
            >
              Clear
            </button>
          )}
        </header>

        {/* Error */}
        {error && (
          <div
            className="bg-red-900/30 border border-red-700 rounded-lg px-4 py-3 text-sm text-red-300"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Empty state */}
        {!selectedBook && !isLoading && (
          <div className="relative">
            {/* Grayed-out shell */}
            <div
              className="flex gap-6 opacity-30 pointer-events-none select-none"
              aria-hidden="true"
            >
              <div className="w-80 shrink-0 space-y-4">
                <div className="h-48 bg-slate-800 border border-slate-700 rounded-lg" />
                <div className="h-64 bg-slate-800 border border-slate-700 rounded-lg" />
                <div className="h-32 bg-slate-800 border border-slate-700 rounded-lg" />
              </div>
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-4 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="h-16 bg-slate-800 border border-slate-700 rounded-lg"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {[...Array(7)].map((_, i) => (
                    <div
                      key={i}
                      className="h-20 bg-slate-800 border border-slate-700 rounded-lg"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="h-40 bg-slate-800 border border-slate-700 rounded-lg"
                    />
                  ))}
                </div>
              </div>
            </div>
            {/* Centered overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-slate-800 border border-slate-600 rounded-xl px-8 py-6 shadow-2xl text-center">
                <svg
                  className="mx-auto h-10 w-10 text-slate-500 mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                <p className="text-sm font-medium text-slate-200">
                  Search for a book to begin
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Your lessons dashboard will appear here
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Active dashboard */}
        {selectedBook && (
          <div className="flex gap-6">
            <DenseSidebar
              book={selectedBook}
              lessons={lessons}
              completedLessons={completedLessons}
              onToggleLesson={handleToggleLesson}
            />
            <main className="flex-1 space-y-4 min-w-0">
              <DenseStatsBar
                lessons={lessons}
                completedLessons={completedLessons}
                calendarDays={calendarDays}
              />
              <section aria-label="Weekly calendar">
                <DenseCalendarWeek calendarDays={calendarDays} />
              </section>
              <section aria-label="Lesson cards">
                <DenseLessonGrid
                  lessons={lessons}
                  calendarDays={calendarDays}
                />
              </section>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
