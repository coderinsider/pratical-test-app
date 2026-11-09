import { useMemo } from "react";

/**
 * Maps 7 lessons to the days of the current week (Mon-Sun).
 * Returns an array of { date, dayName, dayShort, lesson } objects.
 */
export function useCalendar(lessons = []) {
  const calendarDays = useMemo(() => {
    const today = new Date();
    // Find Monday of this week
    const dayOfWeek = today.getDay(); // 0 = Sunday
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    const dayNames = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];
    const dayShorts = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    return dayNames.map((dayName, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      const lesson = lessons.find((l) => l.dayOfWeek === index + 1) || null;

      return {
        date,
        dayName,
        dayShort: dayShorts[index],
        dayNumber: date.getDate(),
        month: date.toLocaleString("default", { month: "short" }),
        isToday: date.toDateString() === today.toDateString(),
        lesson,
      };
    });
  }, [lessons]);

  return calendarDays;
}
