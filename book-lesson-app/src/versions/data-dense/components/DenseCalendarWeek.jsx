export default function DenseCalendarWeek({ calendarDays }) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {calendarDays.map((day) => (
        <div
          key={day.dayName}
          className={`bg-slate-800 border rounded-lg p-3 min-h-[5rem] ${
            day.isToday
              ? "border-l-4 border-l-blue-600 border-t-slate-700 border-r-slate-700 border-b-slate-700"
              : "border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-slate-400">
              {day.dayShort}
            </span>
            <span
              className={`text-xs font-semibold ${
                day.isToday ? "text-blue-400" : "text-slate-300"
              }`}
            >
              {day.dayNumber}
            </span>
          </div>
          {day.lesson ? (
            <p className="text-xs text-slate-200 leading-tight line-clamp-2">
              {day.lesson.title}
            </p>
          ) : (
            <p className="text-xs text-slate-600 italic">No lesson</p>
          )}
        </div>
      ))}
    </div>
  );
}
