export default function DenseStatsBar({
  lessons,
  completedLessons,
  calendarDays,
}) {
  const totalLessons = lessons.length;
  const uniqueCategories = [...new Set(lessons.map((l) => l.category))].length;
  const completedCount = completedLessons.size;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = calendarDays.filter((d) => d.date >= today).length;

  const stats = [
    { label: "Lessons", value: totalLessons, icon: "📚" },
    { label: "Categories", value: uniqueCategories, icon: "🏷️" },
    { label: "Days Left", value: daysLeft, icon: "📅" },
    { label: "Completed", value: completedCount, icon: "✅" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 flex items-center gap-3"
        >
          <span className="text-lg" aria-hidden="true">
            {stat.icon}
          </span>
          <div>
            <p className="text-lg font-bold text-slate-100">{stat.value}</p>
            <p className="text-xs text-slate-400">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
