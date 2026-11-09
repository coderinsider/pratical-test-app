const categoryColors = {
  Mindset: "bg-purple-600/20 text-purple-300 border-purple-600/30",
  Productivity: "bg-green-600/20 text-green-300 border-green-600/30",
  Leadership: "bg-yellow-600/20 text-yellow-300 border-yellow-600/30",
  Communication: "bg-pink-600/20 text-pink-300 border-pink-600/30",
  Strategy: "bg-cyan-600/20 text-cyan-300 border-cyan-600/30",
  Finance: "bg-emerald-600/20 text-emerald-300 border-emerald-600/30",
  Creativity: "bg-orange-600/20 text-orange-300 border-orange-600/30",
  Health: "bg-red-600/20 text-red-300 border-red-600/30",
};

const defaultColor = "bg-slate-600/20 text-slate-300 border-slate-600/30";

const dayLabels = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function DenseLessonGrid({ lessons, calendarDays }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      {lessons.map((lesson, index) => {
        const colorClass = categoryColors[lesson.category] || defaultColor;
        const assignedDay = dayLabels[lesson.dayOfWeek - 1] || "Unassigned";

        return (
          <article
            key={lesson.id}
            className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:shadow-lg hover:shadow-slate-900/50 transition-shadow"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="shrink-0 text-xs font-bold text-slate-500 bg-slate-700 w-6 h-6 rounded flex items-center justify-center">
                  {index + 1}
                </span>
                <h4 className="text-sm font-semibold text-slate-100 truncate">
                  {lesson.title}
                </h4>
              </div>
              <span
                className={`shrink-0 text-xs px-2 py-0.5 rounded-full border ${colorClass}`}
              >
                {lesson.category}
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-3">
              {lesson.description}
            </p>

            <div className="bg-slate-900/60 border border-slate-700 rounded-md p-3 mb-3">
              <p className="text-xs font-medium text-blue-400 mb-1">
                Action Step
              </p>
              <p className="text-sm text-slate-200 leading-relaxed">
                {lesson.actionStep}
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {assignedDay}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}
