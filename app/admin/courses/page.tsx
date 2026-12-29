"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Plus, Trash2, Calendar } from "lucide-react";

type Course = {
  id: number;
  course_code: string;
  course_name: string;
  category: string | null;
  teacher_id: string | null;
  teach_day: string | null;
  teach_time: string | null;
};

type Teacher = {
  id: string;
  full_name: string | null;
  department: string | null;
};

const CATEGORIES = [
  "หมวดวิชาศึกษาทั่วไป",
  "หมวดวิชาเฉพาะ (บังคับ)",
  "หมวดวิชาเฉพาะ (เลือก)",
  "หมวดวิชาเลือกเสรี",
];

const DAYS = ["จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์"];
const TIME_SLOTS = [
  "08:30 - 10:30",
  "10:30 - 12:30",
  "13:30 - 15:30",
  "15:30 - 17:30",
];

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  // ตัวกรองหมวดหมู่ (Dropdown)
  const [filterCategory, setFilterCategory] = useState("all");

  // ฟอร์มเพิ่มรายวิชา
  const [courseCode, setCourseCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[1]);
  const [teacherId, setTeacherId] = useState("");
  const [teachDay, setTeachDay] = useState(DAYS[0]);
  const [teachTime, setTeachTime] = useState(TIME_SLOTS[0]);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: courseData }, { data: teacherData }] = await Promise.all([
      supabase.from("courses").select("*").order("id", { ascending: false }),
      supabase
        .from("profiles")
        .select("id, full_name, department")
        .eq("role", "teacher"),
    ]);

    if (courseData) setCourses(courseData);
    if (teacherData) setTeachers(teacherData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredCourses = useMemo(() => {
    if (filterCategory === "all") return courses;
    return courses.filter((c) => c.category === filterCategory);
  }, [courses, filterCategory]);

  const getTeacherName = (id: string | null) => {
    if (!id) return "-";
    return teachers.find((t) => t.id === id)?.full_name || "-";
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseName.trim()) return;

    const { error } = await supabase.from("courses").insert([
      {
        course_code: courseCode.trim(),
        course_name: courseName.trim(),
        category,
        teacher_id: teacherId || null,
        teach_day: teachDay,
        teach_time: teachTime,
      },
    ]);

    if (error) {
      alert("เพิ่มไม่สำเร็จ: " + error.message);
      return;
    }

    setCourseCode("");
    setCourseName("");
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("ต้องการลบรายวิชานี้ใช่หรือไม่?")) return;
    const { error } = await supabase.from("courses").delete().eq("id", id);
    if (!error) fetchData();
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-2 inline-block">
          จัดการรายวิชา
        </h1>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0F2A4A] font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
        >
          <option value="all">หมวดหมู่: ทั้งหมด</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* ฟอร์มเพิ่มรายวิชา */}
      <form
        onSubmit={handleAdd}
        className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-[#C9A227] shadow-sm mb-6 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="รหัสวิชา (เช่น 2043101)"
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            required
          />
          <input
            type="text"
            placeholder="ชื่อวิชา (เช่น Computer Graphic)"
            value={courseName}
            onChange={(e) => setCourseName(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm sm:col-span-2 focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          >
            <option value="">-- เลือกอาจารย์ผู้สอน --</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.full_name || "ไม่ระบุชื่อ"}
              </option>
            ))}
          </select>

          <select
            value={teachDay}
            onChange={(e) => setTeachDay(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                วัน{d}
              </option>
            ))}
          </select>

          <select
            value={teachTime}
            onChange={(e) => setTeachTime(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-[#0F2A4A] hover:bg-[#193C66] text-[#E5C158] border border-[#C9A227]/40 px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> เพิ่มวิชา
          </button>
        </div>
      </form>

      {/* ตารางรายวิชา */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[700px]">
          <thead className="bg-[#0F2A4A] text-[#E5C158]">
            <tr>
              <th className="px-4 py-3 font-semibold">รหัสวิชา</th>
              <th className="px-4 py-3 font-semibold">ชื่อวิชา</th>
              <th className="px-4 py-3 font-semibold">หมวดหมู่</th>
              <th className="px-4 py-3 font-semibold">อาจารย์ผู้สอน</th>
              <th className="px-4 py-3 font-semibold">วัน/เวลาสอน</th>
              <th className="px-4 py-3 font-semibold text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                  กำลังโหลดข้อมูล...
                </td>
              </tr>
            ) : filteredCourses.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                  ยังไม่มีข้อมูลรายวิชาในหมวดหมู่นี้
                </td>
              </tr>
            ) : (
              filteredCourses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-[#0F2A4A]">
                    {c.course_code}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{c.course_name}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">
                    {c.category || "-"}
                  </td>
                  <td className="px-4 py-3">
                    {c.teacher_id ? (
                      <Link
                        href={`/admin/schedules?teacherId=${c.teacher_id}`}
                        className="inline-flex items-center gap-1 text-[#0F2A4A] hover:text-[#C9A227] font-medium underline underline-offset-2"
                        title="ดูตารางสอนอาจารย์ท่านนี้"
                      >
                        {getTeacherName(c.teacher_id)}
                        <Calendar className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {c.teach_day ? `วัน${c.teach_day} ${c.teach_time || ""}` : "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      title="ลบ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}