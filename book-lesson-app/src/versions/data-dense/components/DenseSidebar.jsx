export default function DenseSidebar({
  book,
  lessons,
  completedLessons,
  onToggleLesson,
}) {
  const completedCount = completedLessons.size;
  const categories = [...new Set(lessons.map((l) => l.category))];
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <aside className="w-80 shrink-0 space-y-4 overflow-y-auto max-h-[calc(100vh-8rem)]">
      {/* Book Info Card */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            className="w-full h-48 object-contain rounded-md mb-3 bg-slate-900"
          />
        ) : (
          <div
            className="w-full h-3 rounded-t-sm mb-3"
            style={{ backgroundColor: book.coverColor }}
          />
        )}
        <h2 className="text-base font-semibold text-slate-100 leading-tight">
          {book.title}
        </h2>
        <p className="text-sm text-slate-400 mt-1">{book.author}</p>
        <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-600/30">
          {book.genre}
        </span>
        <p className="text-sm text-slate-300 mt-3 leading-relaxed">
          {book.description}
        </p>
      </div>

      {/* Progress Tracker */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Progress</h3>
        <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(completedCount / 7) * 100}%` }}
          />
        </div>
        <ul className="space-y-2" role="list">
          {lessons.map((lesson) => (
            <li key={lesson.id} className="flex items-start gap-2">
              <input
                type="checkbox"
                id={`lesson-check-${lesson.id}`}
                checked={completedLessons.has(lesson.id)}
                onChange={() => onToggleLesson(lesson.id)}
                className="mt-0.5 h-4 w-4 rounded border-slate-500 bg-slate-700 text-blue-600 focus:ring-blue-600 focus:ring-offset-0 cursor-pointer"
                aria-label={`Mark "${lesson.title}" as complete`}
              />
              <label
                htmlFor={`lesson-check-${lesson.id}`}
                className="text-sm text-slate-300 leading-tight cursor-pointer select-none"
              >
                <span
                  className={
                    completedLessons.has(lesson.id)
                      ? "line-through text-slate-500"
                      : ""
                  }
                >
                  {lesson.title}
                </span>
                <span className="block text-xs text-slate-500">
                  {dayLabels[lesson.dayOfWeek - 1]}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      {/* Stats Summary */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Stats</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-slate-300">
            <span>Completed</span>
            <span className="font-medium text-blue-400">
              {completedCount}/7
            </span>
          </div>
          <div>
            <span className="text-slate-300">Categories</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 border border-slate-600"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
