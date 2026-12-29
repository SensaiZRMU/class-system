"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";

type ScheduleItem = {
  day: string;
  time: string;
  courseCode: string;
  courseName: string;
  room: string;
  section: string;
};

const DAYS = ["จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์"];
const TIME_SLOTS = [
  "08:30 - 10:30",
  "10:30 - 12:30",
  "13:30 - 15:30",
  "15:30 - 17:30",
];

// ข้อมูลตัวอย่างตารางสอน (สามารถเชื่อมดึงจากตาราง schedules ใน Supabase เพิ่มเติมได้)
const SAMPLE_SCHEDULE: ScheduleItem[] = [
  {
    day: "จันทร์",
    time: "08:30 - 10:30",
    courseCode: "2043101",
    courseName: "Computer Graphic",
    room: "LAB 102",
    section: "Sec.1",
  },
  {
    day: "พุธ",
    time: "13:30 - 15:30",
    courseCode: "2043202",
    courseName: "Web Application Development",
    room: "LAB 204",
    section: "Sec.2",
  },
];

export default function TeacherSchedulePage() {
  const [selectedWeek, setSelectedWeek] = useState("สัปดาห์ปัจจุบัน");

  const getItem = (day: string, time: string) =>
    SAMPLE_SCHEDULE.find((item) => item.day === day && item.time === time);

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-2 inline-flex items-center gap-2">
          <Calendar className="w-6 h-6 text-[#C9A227]" />
          ตารางสอนรายสัปดาห์
        </h1>

        <select
          value={selectedWeek}
          onChange={(e) => setSelectedWeek(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0F2A4A] font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
        >
          <option value="สัปดาห์ปัจจุบัน">สัปดาห์ปัจจุบัน</option>
          <option value="สัปดาห์ถัดไป">สัปดาห์ถัดไป</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-[#C9A227] shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse min-w-[700px]">
          <thead className="bg-[#0F2A4A] text-[#E5C158]">
            <tr>
              <th className="px-4 py-3 font-semibold border-r border-white/10 w-32">
                วัน / เวลา
              </th>
              {TIME_SLOTS.map((slot) => (
                <th
                  key={slot}
                  className="px-4 py-3 font-semibold text-center border-r border-white/10 last:border-r-0"
                >
                  {slot}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {DAYS.map((day) => (
              <tr key={day} className="hover:bg-slate-50/60">
                <td className="px-4 py-5 font-bold text-[#0F2A4A] bg-slate-50 border-r border-slate-200">
                  {day}
                </td>
                {TIME_SLOTS.map((slot) => {
                  const item = getItem(day, slot);
                  return (
                    <td
                      key={slot}
                      className="p-2 border-r border-slate-100 last:border-r-0 align-top h-24"
                    >
                      {item ? (
                        <div className="p-2.5 rounded-lg bg-[#0F2A4A] text-white border-l-4 border-[#C9A227] shadow-sm h-full">
                          <div className="text-xs font-bold text-[#E5C158]">
                            {item.courseCode} ({item.section})
                          </div>
                          <div className="text-xs mt-0.5 leading-snug">
                            {item.courseName}
                          </div>
                          <div className="text-[11px] text-slate-300 mt-1">
                            ห้อง: {item.room}
                          </div>
                        </div>
                      ) : (
                        <div className="h-full flex items-center justify-center text-xs text-slate-300">
                          -
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}