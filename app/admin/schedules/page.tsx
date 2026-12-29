"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Calendar } from "lucide-react";

type Teacher = {
  id: string;
  full_name: string | null;
  department: string | null;
};

type Course = {
  id: number;
  course_code: string;
  course_name: string;
  category: string | null;
  teacher_id: string | null;
  teach_day: string | null;
  teach_time: string | null;
};

const DAYS = ["จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์"];
const TIME_SLOTS = [
  "08:30 - 10:30",
  "10:30 - 12:30",
  "13:30 - 15:30",
  "15:30 - 17:30",
];

function AdminSchedulesContent() {
  const searchParams = useSearchParams();
  const initialTeacherId = searchParams.get("teacherId") || "";

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState(initialTeacherId);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeachers = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, department")
        .eq("role", "teacher");
      if (data && data.length > 0) {
        setTeachers(data);
        if (!initialTeacherId) setSelectedTeacherId(data[0].id);
      }
      setLoading(false);
    };
    fetchTeachers();
  }, [initialTeacherId]);

  useEffect(() => {
    const fetchCourses = async () => {
      if (!selectedTeacherId) {
        setCourses([]);
        return;
      }
      const { data } = await supabase
        .from("courses")
        .select("*")
        .eq("teacher_id", selectedTeacherId);
      if (data) setCourses(data);
    };
    fetchCourses();
  }, [selectedTeacherId]);

  const getCourseAt = (day: string, time: string) =>
    courses.find((c) => c.teach_day === day && c.teach_time === time);

  const selectedTeacher = teachers.find((t) => t.id === selectedTeacherId);

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-2 inline-flex items-center gap-2">
          <Calendar className="w-6 h-6 text-[#C9A227]" />
          ตารางสอนอาจารย์
        </h1>

        <select
          value={selectedTeacherId}
          onChange={(e) => setSelectedTeacherId(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0F2A4A] font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A227] min-w-[240px]"
        >
          {teachers.length === 0 ? (
            <option value="">ยังไม่มีรายชื่ออาจารย์</option>
          ) : (
            teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.full_name || "ไม่ระบุชื่อ"} ({t.department || "-"})
              </option>
            ))
          )}
        </select>
      </div>

      {selectedTeacher && (
        <p className="text-sm text-slate-600 mb-4">
          กำลังแสดงตารางสอนของ:{" "}
          <strong className="text-[#0F2A4A]">
            {selectedTeacher.full_name}
          </strong>{" "}
          สาขาวิชา {selectedTeacher.department || "-"}
        </p>
      )}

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
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                  กำลังโหลดตารางสอน...
                </td>
              </tr>
            ) : (
              DAYS.map((day) => (
                <tr key={day} className="hover:bg-slate-50/60">
                  <td className="px-4 py-5 font-bold text-[#0F2A4A] bg-slate-50 border-r border-slate-200">
                    {day}
                  </td>
                  {TIME_SLOTS.map((slot) => {
                    const item = getCourseAt(day, slot);
                    return (
                      <td
                        key={slot}
                        className="p-2 border-r border-slate-100 last:border-r-0 align-top h-24"
                      >
                        {item ? (
                          <div className="p-2.5 rounded-lg bg-[#0F2A4A] text-white border-l-4 border-[#C9A227] shadow-sm h-full">
                            <div className="text-xs font-bold text-[#E5C158]">
                              {item.course_code}
                            </div>
                            <div className="text-xs mt-0.5 leading-snug">
                              {item.course_name}
                            </div>
                            <div className="text-[11px] text-slate-300 mt-1">
                              {item.category || ""}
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminSchedulesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-400">กำลังโหลดตารางสอน...</div>
      }
    >
      <AdminSchedulesContent />
    </Suspense>
  );
}