"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        // Layout
        months: "flex flex-col sm:flex-row gap-4",
        month: "w-full relative",
        month_caption: "flex justify-center items-center relative pt-1 pb-2",
        caption_label: "text-base font-semibold text-[#2D3436] capitalize",
        nav: "absolute inset-x-0 top-1 flex justify-between items-center px-1 pointer-events-none",
        button_previous: "pointer-events-auto h-7 w-7 flex items-center justify-center rounded-full text-[#636E72] hover:text-[#2D3436] hover:bg-[#E8F2DC] transition-colors",
        button_next: "pointer-events-auto h-7 w-7 flex items-center justify-center rounded-full text-[#636E72] hover:text-[#2D3436] hover:bg-[#E8F2DC] transition-colors",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "text-[#95A5A6] w-9 text-center font-bold text-[0.65rem] uppercase tracking-wider pb-1",
        weeks: "mt-1",
        week: "flex w-full mt-1",
        // Days
        day: "relative p-0 text-center [&:has([aria-selected])]:bg-[#E8F2DC] [&:has([aria-selected])]:rounded-lg",
        day_button: "h-9 w-9 p-0 font-medium rounded-lg text-[#2D3436] hover:bg-[#E8F2DC] hover:text-[#2D3436] focus:outline-none focus:ring-2 focus:ring-[#7CB518]/30 transition-colors",
        // States — DayFlag & SelectionState keys
        selected: "bg-[#7CB518] text-white hover:bg-[#6AA015] hover:text-white font-bold rounded-lg shadow-sm",
        today: "bg-[#E8F2DC] text-[#4A7C00] font-bold ring-1 ring-[#7CB518]/50",
        outside: "text-[#BDC3C7] opacity-60",
        disabled: "text-[#DFE6E9] opacity-40 cursor-not-allowed",
        hidden: "invisible",
        range_start: "rounded-l-lg",
        range_end: "rounded-r-lg",
        range_middle: "bg-[#E8F2DC] text-[#2D3436] rounded-none",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, ...chevronProps }) =>
          orientation === "left" ? (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            <ChevronLeft className="h-4 w-4" {...(chevronProps as any)} />
          ) : (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            <ChevronRight className="h-4 w-4" {...(chevronProps as any)} />
          ),
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
