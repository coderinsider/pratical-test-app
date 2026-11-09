import { useState, useRef, useEffect } from "react";

export default function DenseSearch({
  query,
  results,
  isSearching,
  onSearch,
  onSelect,
  onClear,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setIsOpen(results.length > 0 || isSearching);
  }, [results, isSearching]);

  function handleChange(e) {
    onSearch(e.target.value);
  }

  function handleSelect(book) {
    onSelect(book);
    setIsOpen(false);
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Search for a book by title or author..."
          className="w-full pl-10 pr-10 py-2.5 bg-slate-800 border border-slate-600 rounded-lg text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          aria-label="Search books"
          aria-expanded={isOpen}
          aria-controls="search-results"
          role="combobox"
          aria-autocomplete="list"
        />
        {query && (
          <button
            onClick={onClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            aria-label="Clear search"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {isOpen && (
        <ul
          id="search-results"
          role="listbox"
          className="absolute z-50 mt-1 w-full bg-slate-800 border border-slate-600 rounded-lg shadow-xl max-h-72 overflow-y-auto"
        >
          {isSearching && (
            <li className="px-4 py-3 text-sm text-slate-400">Searching...</li>
          )}
          {!isSearching && results.length === 0 && query.trim() && (
            <li className="px-4 py-3 text-sm text-slate-400">No books found</li>
          )}
          {!isSearching &&
            results.map((book) => (
              <li
                key={book.id}
                role="option"
                onClick={() => handleSelect(book)}
                className="px-4 py-3 cursor-pointer hover:bg-slate-700 border-b border-slate-700 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt=""
                      className="w-8 h-12 object-cover rounded shrink-0 bg-slate-900"
                    />
                  ) : (
                    <div
                      className="w-8 h-12 rounded shrink-0"
                      style={{ backgroundColor: book.coverColor }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {book.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {book.author}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs px-2 py-0.5 rounded-full bg-slate-600 text-slate-300">
                    {book.genre}
                  </span>
                </div>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
