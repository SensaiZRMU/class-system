"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Plus, Printer, FileText } from "lucide-react";

type MakeupRequest = {
  id: number;
  request_date: string;
  education_level: string;
  request_type: string;
  reason_detail: string | null;
  status: string;
};

export default function TeacherRequestsPage() {
  const [requests, setRequests] = useState<MakeupRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("makeup_requests")
      .select("id, request_date, education_level, request_type, reason_detail, status")
      .order("id", { ascending: false });
    if (!error && data) setRequests(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const typeLabel = (type: string) => {
    if (type === "substitute") return "จัดสอนแทน";
    if (type === "official_duty") return "แลกชั่วโมงสอน/สอนชดเชย (ไปราชการ)";
    return "งดสอนเพราะเหตุจำเป็น";
  };

  const statusBadge = (status: string) => {
    if (status === "approved")
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">อนุมัติแล้ว</span>;
    if (status === "rejected")
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">ไม่อนุมัติ</span>;
    return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">รออนุมัติ</span>;
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-2 inline-block">
          แบบฟอร์มขอสอนชดเชย
        </h1>
        <Link
          href="/teacher/requests/new"
          className="bg-[#0F2A4A] hover:bg-[#193C66] text-[#E5C158] border border-[#C9A227]/40 px-4 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> สร้างแบบฟอร์มใหม่
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-[#C9A227] shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#0F2A4A] text-[#E5C158]">
            <tr>
              <th className="px-5 py-3 font-semibold">วันที่ยื่นคำขอ</th>
              <th className="px-5 py-3 font-semibold">ประเภทคำขอ</th>
              <th className="px-5 py-3 font-semibold">ระดับการศึกษา</th>
              <th className="px-5 py-3 font-semibold">สถานะ</th>
              <th className="px-5 py-3 font-semibold text-right">พิมพ์ / PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                  กำลังโหลดข้อมูล...
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  ยังไม่มีรายการขอสอนชดเชย
                </td>
              </tr>
            ) : (
              requests.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-[#0F2A4A]">{r.request_date}</td>
                  <td className="px-5 py-3 text-slate-700">
                    <div>{typeLabel(r.request_type)}</div>
                    {r.reason_detail && (
                      <div className="text-xs text-slate-500 mt-0.5">{r.reason_detail}</div>
                    )}
                  </td>
                  <td className="px-5 py-3 text-slate-700">{r.education_level}</td>
                  <td className="px-5 py-3">{statusBadge(r.status)}</td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/teacher/requests/${r.id}/print`}
                      className="inline-flex items-center gap-1.5 text-[#0F2A4A] hover:text-[#C9A227] font-medium px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Printer className="w-4 h-4" /> Export PDF
                    </Link>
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