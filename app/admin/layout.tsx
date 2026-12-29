import Link from "next/link";
import { BookOpen, DoorOpen, Users, BarChart3, Calendar, Home } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-[#0F2A4A] text-white flex flex-col border-r-2 border-[#C9A227]">
        <div className="p-6 border-b border-white/10">
          <h2 className="font-bold text-lg text-[#E5C158]">ผู้ดูแลระบบ</h2>
          <p className="text-xs text-slate-300 mt-0.5">ระบบสอนชดเชย มทร.สุวรรณภูมิ</p>
        </div>
        <nav className="flex-1 p-4 space-y-1.5 text-sm">
          <Link
            href="/admin/courses"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-[#193C66] hover:text-[#E5C158] font-medium transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#C9A227]" /> จัดการรายวิชา
          </Link>
          <Link
            href="/admin/classrooms"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-[#193C66] hover:text-[#E5C158] font-medium transition-colors"
          >
            <DoorOpen className="w-4 h-4 text-[#C9A227]" /> จัดการห้องเรียน
          </Link>
          <Link
            href="/admin/sections"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-[#193C66] hover:text-[#E5C158] font-medium transition-colors"
          >
            <Users className="w-4 h-4 text-[#C9A227]" /> จัดการห้องนักศึกษา (Sec.)
          </Link>
          <Link
            href="/admin/schedules"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-[#193C66] hover:text-[#E5C158] font-medium transition-colors"
          >
            <Calendar className="w-4 h-4 text-[#C9A227]" /> ตารางสอนอาจารย์
          </Link>
          <Link
            href="/admin/reports"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-[#193C66] hover:text-[#E5C158] font-medium transition-colors"
          >
            <BarChart3 className="w-4 h-4 text-[#C9A227]" /> รายงานแยกตามภาคการศึกษา
          </Link>
        </nav>
        <div className="p-4 border-t border-white/10">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-[#E5C158] transition-colors"
          >
            <Home className="w-4 h-4" /> ออกจากระบบ / หน้าแรก
          </Link>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}