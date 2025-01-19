import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, startOfWeek, addDays } from "date-fns";
import { calendarData } from "./calendarData";
import { it } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getWeekDates = (date: string): string[] => {
  const currentDateObj = new Date(date);
  const weekStart = startOfWeek(currentDateObj, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(weekStart, i);
    return format(day, "yyyy-MM-dd", { locale: it });
  });
};

export const getItemsForTomorrow = () => {
  const currentDate: string = format(addDays(new Date(), 1), "yyyy-MM-dd", { locale: it });
  return calendarData[currentDate] || [];
};

export const getItemsForDate = (date: Date) => {
  const currentDate: string = format(date, "yyyy-MM-dd", { locale: it });
  return calendarData[currentDate] || [];
};

export const getItemsForWeek = () => {
  const currentDate: string = format(new Date(), "yyyy-MM-dd", {locale: it});
  const weekDates = getWeekDates(currentDate);
  return weekDates.map((date) => calendarData[date] || []);
};

const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

export const getWeekdayByIndex = (index: number): string => {
  if (index < 0 || index > 6) {
    throw new Error("Index must be between 0 and 6");
  }
  const day = addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), index);
  return capitalize(format(day, "EEEE d/MM", { locale: it }));
};

export const getTodayFormat = () =>
  format(new Date(), "EEEE d MMMM yyyy", { locale: it }).replace(/\b\w/g, (c) =>
    c.toUpperCase()
  );

export const getDateFormat = (date: Date) =>
  format(date, "EEEE d MMMM yyyy", { locale: it }).replace(/\b\w/g, (c) =>
    c.toUpperCase()
  );
