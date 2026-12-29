"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Save } from "lucide-react";

const COURSES = [
  { code: "2043101", name: "Computer Graphic" },
  { code: "2043102", name: "Database Systems" },
  { code: "2043103", name: "Computer Programming" },
  { code: "2043104", name: "Data Structures and Algorithms" },
  { code: "2043105", name: "Operating Systems" },
  { code: "2043106", name: "Computer Networks" },
  { code: "2043107", name: "Software Engineering" },
  { code: "2043108", name: "Web Application Development" },
  { code: "2043109", name: "Mobile Application Development" },
  { code: "2043110", name: "System Analysis and Design" },
  { code: "2043201", name: "Information Security" },
  { code: "2043202", name: "Artificial Intelligence" },
  { code: "2043203", name: "Data Science and Analytics" },
  { code: "2043204", name: "Cloud Computing" },
  { code: "2043205", name: "Internet of Things (IoT)" },
  { code: "2043206", name: "Digital Marketing" },
  { code: "2043207", name: "E-Commerce Management" },
  { code: "2043208", name: "IT Project Management" },
  { code: "2043209", name: "Human-Computer Interaction" },
  { code: "2043210", name: "Multimedia Technology" },
];

const SECTIONS = [
  "IS 1/1", "IS 1/2", "IS 2/1", "IS 2/2", "IS 3/1",
  "IS 3/2", "IS 4/1", "IS 4/2", "CS 1/1", "CS 1/2",
  "CS 2/1", "CS 2/2", "CS 3/1", "CS 3/2", "CS 4/1",
  "IT 1/1", "IT 2/1", "IT 3/1", "IT 4/1", "Sec.1 (ภาคสมทบ)",
];

const ROOMS = [
  "LAB 101", "LAB 102", "LAB 103", "LAB 104", "LAB 105",
  "LAB 201", "LAB 202", "LAB 203", "LAB 204", "LAB 205",
  "32-101", "32-102", "32-201", "32-202", "32-301",
  "32-302", "32-401", "32-402", "ห้องประชุม 1", "Online (Zoom/Teams)",
];

export default function NewRequestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [requestDate, setRequestDate] = useState("");
  const [educationLevel, setEducationLevel] = useState("ปริญญาตรี");
  const [requestType, setRequestType] = useState("official_duty");
  const [reasonDetail, setReasonDetail] = useState("");

  const [courseCode, setCourseCode] = useState(COURSES[0].code);
  const [courseName, setCourseName] = useState(COURSES[0].name);
  const [section, setSection] = useState(SECTIONS[0]);
  const [room, setRoom] = useState(ROOMS[0]);
  const [originalDate, setOriginalDate] = useState("");
  const [makeupDate, setMakeupDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("12:00");

  useEffect(() => {
    setRequestDate(new Date().toISOString().split("T")[0]);
  }, []);

  // เมื่อเปลี่ยนรหัสวิชา ให้เปลี่ยนชื่อวิชาตามอัตโนมัติ
  const handleCourseCodeChange = (code: string) => {
    setCourseCode(code);
    const found = COURSES.find((c) => c.code === code);
    if (found) setCourseName(found.name);
  };

  // เมื่อเปลี่ยนชื่อวิชา ให้เปลี่ยนรหัสวิชาตามอัตโนมัติ
  const handleCourseNameChange = (name: string) => {
    setCourseName(name);
    const found = COURSES.find((c) => c.name === name);
    if (found) setCourseCode(found.code);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const detailText = [
      reasonDetail.trim(),
      `วิชา: ${courseCode} ${courseName}`,
      `Sec: ${section}`,
      originalDate ? `วันที่งดสอน: ${originalDate}` : "",
      makeupDate ? `วันที่สอนชดเชย: ${makeupDate}` : "",
      `เวลา: ${startTime} - ${endTime} น.`,
      `ห้อง: ${room}`,
    ]
      .filter(Boolean)
      .join(" | ");

    const { error } = await supabase.from("makeup_requests").insert([
      {
        teacher_id: user?.id ?? null,
        request_date: requestDate,
        education_level: educationLevel,
        request_type: requestType,
        reason_detail: detailText || null,
        status: "pending",
      },
    ]);

    setLoading(false);

    if (error) {
      alert("บันทึกแบบฟอร์มไม่สำเร็จ: " + error.message);
      return;
    }

    router.push("/teacher/requests");
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/teacher/requests"
          className="p-2 rounded-lg text-[#0F2A4A] hover:bg-slate-200 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-1">
          สร้างแบบฟอร์มขอสอนชดเชย
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl border border-slate-200 border-t-4 border-t-[#C9A227] shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#0F2A4A] mb-1">
              วันที่ยื่นคำขอ
            </label>
            <input
              type="date"
              value={requestDate}
              onChange={(e) => setRequestDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F2A4A] mb-1">
              ระดับการศึกษา
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            >
              <option value="ปริญญาตรี">ปริญญาตรี</option>
              <option value="ปริญญาโท">ปริญญาโท</option>
              <option value="ปวส.">ปวส.</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#0F2A4A] mb-1">
            ประเภทคำขอ
          </label>
          <select
            value={requestType}
            onChange={(e) => setRequestType(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          >
            <option value="official_duty">แลกชั่วโมงสอน/สอนชดเชย (ไปราชการ)</option>
            <option value="substitute">จัดสอนแทน</option>
            <option value="personal_reason">งดสอนเพราะเหตุจำเป็น</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#0F2A4A] mb-1">
            เหตุผลการขอสอนชดเชย / แลกชั่วโมงสอน
          </label>
          <input
            type="text"
            value={reasonDetail}
            onChange={(e) => setReasonDetail(e.target.value)}
            placeholder="เช่น ไปราชการประชุมวิชาการ ณ ศูนย์พระนครศรีอยุธยา"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            required
          />
        </div>

        <hr className="border-slate-100" />
        <h2 className="text-sm font-bold text-[#0F2A4A]">
          รายละเอียดรายวิชาและการนัดสอนชดเชย
        </h2>

        {/* รหัสวิชา & ชื่อวิชา (Dropdown เชื่อมกันอัตโนมัติ) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              รหัสวิชา
            </label>
            <select
              value={courseCode}
              onChange={(e) => handleCourseCodeChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227] cursor-pointer"
            >
              {COURSES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              ชื่อวิชา
            </label>
            <select
              value={courseName}
              onChange={(e) => handleCourseNameChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227] cursor-pointer"
            >
              {COURSES.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ห้องนักศึกษา & ห้องเรียน (Dropdown) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              ห้องนักศึกษา (Sec.)
            </label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227] cursor-pointer"
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              ห้องเรียน
            </label>
            <select
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A227] cursor-pointer"
            >
              {ROOMS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* วันที่งดสอน, วันที่สอนชดเชย, เวลา (Time Picker) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              วันที่งดสอน
            </label>
            <input
              type="date"
              value={originalDate}
              onChange={(e) => setOriginalDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              วันที่สอนชดเชย
            </label>
            <input
              type="date"
              value={makeupDate}
              onChange={(e) => setMakeupDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            เวลาสอนชดเชย (เลื่อนเลือกเวลาเริ่มต้น - สิ้นสุด)
          </label>
          <div className="flex items-center gap-3">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
              required
            />
            <span className="text-sm font-medium text-slate-500">ถึง</span>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
              required
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <Link
            href="/teacher/requests"
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50"
          >
            ยกเลิก
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#0F2A4A] hover:bg-[#193C66] text-[#E5C158] border border-[#C9A227]/40 px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />{" "}
            {loading ? "กำลังบันทึก..." : "บันทึกแบบฟอร์ม"}
          </button>
        </div>
      </form>
    </div>
  );
}