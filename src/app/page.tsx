import React from "react";
import { Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getItemsForToday,
  getItemsForWeek,
  getTodayFormat,
  getWeekdayByIndex,
} from "@/lib/utils";
import { Trash2, Newspaper, Milk, Martini, Bone } from "lucide-react";

const WasteScheduleApp = () => {
  const colorMatch = [
    { item: 'Umido', color: 'bg-amber-700', icon: Bone },
    { item: 'Plastica', color: 'bg-yellow-600', icon: Milk },
    { item: 'Carta', color: 'bg-blue-600', icon: Newspaper },
    { item: 'Secco', color: 'bg-gray-600', icon: Trash2 },
    { item: 'Vetro', color: 'bg-green-600', icon: Martini },
  ];

  const getColorByItem = (item: string): string => {
    const match = colorMatch.find((el) => el.item === item);
    return match ? match.color : '';
  }

  const getIconByItem = (item: string) => {
    const match = colorMatch.find((el) => el.item === item);
    return match ? match.icon : '';
  }

  return (
    <div className="max-w-md mx-auto p-2 pb-10 bg-gray-950 min-h-screen">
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
            <Calendar className="w-6 h-6 text-gray-300" />
            <div className="grid grid-cols-2 gap-5 w-full">
              {getItemsForToday().length > 0 ? (
                getItemsForToday().map((item, i) => {
                  return (
                    <div
                      key={i}
                      className={`text-lg text-center font-semibold px-2 py-1 rounded-full text-gray-100 ${getColorByItem(item)}`}
                    >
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
                className="flex items-center flex-row justify-between p-3 rounded-lg bg-gray-800 border border-gray-700 gap-5"
              >
                <span className="font-medium text-gray-200">
                  {getWeekdayByIndex(index)}
                </span>
                <div className="grid grid-cols-2 mb-1 mt-1 gap-1 w-full">
                  {items.map((item, i) => {
                    return (
                      <span
                        key={i}
                        className={`px-1 w-full text-center py-1 rounded-full text-gray-100 ${getColorByItem(item)}`}
                      >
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
    </div>
  );
};

export default WasteScheduleApp;
