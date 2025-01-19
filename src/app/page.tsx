"use client";
import React, { useState } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getDateFormat,
  getItemsForDate,
  getItemsForTomorrow,
  getItemsForWeek,
  getTodayFormat,
  getWeekdayByIndex,
} from "@/lib/utils";
import { Trash2, Newspaper, Milk, Martini, Bone } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { it } from "date-fns/locale"

enum Steps {
  HOME,
  CALENDAR,
}

const WasteScheduleApp = () => {
  const [step, setStep] = useState(Steps.HOME);
  const [date, setDate] = useState<Date | undefined>(new Date());

  const colorMatch = [
    { item: "Umido", color: "bg-amber-700", icon: Bone },
    { item: "Plastica", color: "bg-yellow-600", icon: Milk },
    { item: "Carta", color: "bg-blue-600", icon: Newspaper },
    { item: "Secco", color: "bg-gray-600", icon: Trash2 },
    { item: "Vetro", color: "bg-green-600", icon: Martini },
  ];

  const getColorByItem = (item: string): string => {
    const match = colorMatch.find((el) => el.item === item);
    return match ? match.color : "";
  };

  const getIconByItem = (item: string) => {
    const match = colorMatch.find((el) => el.item === item);
    return match ? match.icon : "";
  };

  return (
    <div className="max-w-md mx-auto p-3 pb-10 bg-gray-950 min-h-screen">
      {step == Steps.HOME ? (
        <Card className="mb-6 bg-gray-900 border-gray-800">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center text-gray-100">
              Raccolta Differenziata
            </CardTitle>
            <div className="text-center text-gray-100 mb-5 mt-5">
              {getTodayFormat()}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-5 bg-gray-800 rounded-lg p-4 mb-6 border border-gray-700">
              <CalendarIcon className="w-6 h-6 text-gray-300" />
              <div className="grid grid-cols-2 gap-5 w-full">
                {getItemsForTomorrow().length > 0 ? (
                  getItemsForTomorrow().map((item, i) => {
                    return (
                      <div
                        key={i}
                        className={`text-lg text-center font-semibold px-2 py-1 rounded-full text-gray-100 ${getColorByItem(item)}`}>
                        <div className="flex items-center justify-center gap-2">
                          {React.createElement(getIconByItem(item))}
                          {item}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-lg text-center font-semibold text-gray-100 w-52">
                    Nessuna raccolta
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              {getItemsForWeek().map((items, index) => (
                <div
                  key={index}
                  className="flex items-center flex-row justify-between p-3 rounded-lg bg-gray-800 border border-gray-700 gap-5">
                  <span className="font-medium text-gray-200">
                    {getWeekdayByIndex(index)}
                  </span>
                  <div className="grid grid-cols-2 mb-1 mt-1 gap-1 w-full">
                    {items.map((item, i) => {
                      return (
                        <span
                          key={i}
                          className={`px-1 w-full text-center py-1 rounded-full text-gray-100 ${getColorByItem(item)}`}>
                          {item}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : step == Steps.CALENDAR ? (
        <>
          <Card className="mb-6 bg-gray-900 border-gray-800">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-center text-gray-100">
                Calendario
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center flex justify-center w-full text-gray-100 mb-12 mt-5">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border"
                  locale={it}
                  lang="it"
                />
              </div>
              <div className="text-center text-gray-100">
                {date && getDateFormat(date)}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gray-900 border-gray-800 ">
            <div className="flex items-center justify-center gap-5 p-4">
              <div className="grid grid-row-2 gap-5 w-full">
                {date && getItemsForDate(date).length > 0 ? (
                  getItemsForDate(date).map((item, i) => {
                    return (
                      <div
                        key={i}
                        className={`text-lg text-center font-semibold px-2 py-1 rounded-full text-gray-100 ${getColorByItem(item)}`}>
                        <div className="flex items-center justify-center gap-2">
                          {React.createElement(getIconByItem(item))}
                          {item}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-lg text-center font-semibold text-gray-100 w-52">
                    Nessuna raccolta
                  </div>
                )}
              </div>
            </div>
          </Card>
        </>
      ) : (<></>)}
      <div className="fixed z-50 w-32 h-12 max-w-lg -translate-x-1/2 bg-gray-800 border border-gray-200 rounded-full bottom-4 left-1/2 dark:bg-gray-700 dark:border-gray-600">
        <div className="flex justify-between justify-items-center h-full max-w-lg grid-cols-5 mx-auto">
          <button
            onClick={() => setStep(Steps.HOME)}
            data-tooltip-target="tooltip-home"
            type="button"
            className={`inline-flex flex-col items-center justify-center px-5 rounded-s-full ${step === Steps.HOME ? "bg-gray-300" : "bg-gray-800"
              } focus:bg-gray-300 dark:hover:bg-gray-800 group`}>
            <svg
              className="w-5 h-5 mb-1 text-gray-500 dark:text-gray-400"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L2 10.414V18a2 2 0 0 0 2 2h3a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h3a2 2 0 0 0 2-2v-7.586l.293.293a1 1 0 0 0 1.414-1.414Z" />
            </svg>
          </button>
          <button
            onClick={() => setStep(Steps.CALENDAR)}
            data-tooltip-target="tooltip-profile"
            type="button"
            className={`inline-flex flex-col items-center justify-center px-5 rounded-e-full ${step === Steps.CALENDAR ? "bg-gray-300" : "bg-gray-800"
              } focus:bg-gray-300 dark:hover:bg-gray-800 group`}>
            <svg
              className="w-6 h-6 mb-1 text-gray-500 dark:text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 11.993a.75.75 0 0 0-.75.75v.006c0 .414.336.75.75.75h.006a.75.75 0 0 0 .75-.75v-.006a.75.75 0 0 0-.75-.75H12ZM12 16.494a.75.75 0 0 0-.75.75v.005c0 .414.335.75.75.75h.005a.75.75 0 0 0 .75-.75v-.005a.75.75 0 0 0-.75-.75H12ZM8.999 17.244a.75.75 0 0 1 .75-.75h.006a.75.75 0 0 1 .75.75v.006a.75.75 0 0 1-.75.75h-.006a.75.75 0 0 1-.75-.75v-.006ZM7.499 16.494a.75.75 0 0 0-.75.75v.005c0 .414.336.75.75.75h.005a.75.75 0 0 0 .75-.75v-.005a.75.75 0 0 0-.75-.75H7.5ZM13.499 14.997a.75.75 0 0 1 .75-.75h.006a.75.75 0 0 1 .75.75v.005a.75.75 0 0 1-.75.75h-.006a.75.75 0 0 1-.75-.75v-.005ZM14.25 16.494a.75.75 0 0 0-.75.75v.006c0 .414.335.75.75.75h.005a.75.75 0 0 0 .75-.75v-.006a.75.75 0 0 0-.75-.75h-.005ZM15.75 14.995a.75.75 0 0 1 .75-.75h.005a.75.75 0 0 1 .75.75v.006a.75.75 0 0 1-.75.75H16.5a.75.75 0 0 1-.75-.75v-.006ZM13.498 12.743a.75.75 0 0 1 .75-.75h2.25a.75.75 0 1 1 0 1.5h-2.25a.75.75 0 0 1-.75-.75ZM6.748 14.993a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z" />
              <path d="M18 2.993a.75.75 0 0 0-1.5 0v1.5h-9V2.994a.75.75 0 1 0-1.5 0v1.497h-.752a3 3 0 0 0-3 3v11.252a3 3 0 0 0 3 3h13.5a3 3 0 0 0 3-3V7.492a3 3 0 0 0-3-3H18V2.993ZM3.748 18.743v-7.5a1.5 1.5 0 0 1 1.5-1.5h13.5a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5h-13.5a1.5 1.5 0 0 1-1.5-1.5Z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WasteScheduleApp;
