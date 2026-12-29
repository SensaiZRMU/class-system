"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Printer, BarChart3, CheckCircle, XCircle, Eye, X } from "lucide-react";

type ReportItem = {
  id: number;
  teacher_id: string | null;
  request_date: string;
  education_level: string;
  request_type: string;
  reason_detail: string | null;
  status: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  department: string | null;
};

function getSemesterLabel(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "ไม่ระบุภาคเรียน";
  const month = d.getMonth() + 1;
  const thaiYear = d.getFullYear() + 543;
  if (month >= 6 && month <= 10) return `1/${thaiYear}`;
  if (month >= 11) return `2/${thaiYear}`;
  if (month <= 3) return `2/${thaiYear - 1}`;
  return `3/${thaiYear - 1} (ฤดูร้อน)`;
}

export default function AdminReportsPage() {
  const [requests, setRequests] = useState<ReportItem[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [selectedSemester, setSelectedSemester] = useState<string>("all");
  const [selectedRequest, setSelectedRequest] = useState<ReportItem | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: reqData }, { data: profData }] = await Promise.all([
      supabase
        .from("makeup_requests")
        .select("*")
        .order("request_date", { ascending: false }),
      supabase.from("profiles").select("id, full_name, department"),
    ]);

    if (reqData) setRequests(reqData);
    if (profData) {
      const map: Record<string, Profile> = {};
      profData.forEach((p) => {
        map[p.id] = p;
      });
      setProfiles(map);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const semesters = useMemo(() => {
    const set = new Set<string>();
    requests.forEach((r) => set.add(getSemesterLabel(r.request_date)));
    return Array.from(set).sort().reverse();
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (selectedSemester === "all") return requests;
    return requests.filter(
      (r) => getSemesterLabel(r.request_date) === selectedSemester
    );
  }, [requests, selectedSemester]);

  const updateStatus = async (id: number, status: "approved" | "rejected") => {
    const { error } = await supabase
      .from("makeup_requests")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setSelectedRequest((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
      fetchData();
    }
  };

  const typeLabel = (type: string) => {
    if (type === "substitute") return "จัดสอนแทน";
    if (type === "official_duty") return "แลกชั่วโมงสอน/สอนชดเชย (ไปราชการ)";
    return "งดสอนเพราะเหตุจำเป็น";
  };

  const statusBadge = (status: string) => {
    if (status === "approved")
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
          อนุมัติแล้ว
        </span>
      );
    if (status === "rejected")
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
          ไม่อนุมัติ
        </span>
      );
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
        รออนุมัติ
      </span>
    );
  };

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 print:mb-4">
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-2 inline-flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[#C9A227]" />
          รายงานผู้ขอสอนชดเชยแยกตามภาคการศึกษา
        </h1>

        <div className="flex items-center gap-3 print:hidden">
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0F2A4A] font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          >
            <option value="all">ทุกภาคการศึกษา</option>
            {semesters.map((sem) => (
              <option key={sem} value={sem}>
                ภาคการศึกษาที่ {sem}
              </option>
            ))}
          </select>

          <button
            onClick={() => window.print()}
            className="bg-[#0F2A4A] hover:bg-[#193C66] text-[#E5C158] border border-[#C9A227]/40 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> พิมพ์ / PDF
          </button>
        </div>
      </div>

      {/* การ์ดสรุปตัวเลข */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl border border-slate-200 border-l-4 border-l-[#0F2A4A] shadow-sm">
          <p className="text-xs text-slate-500">รายการทั้งหมด</p>
          <p className="text-2xl font-bold text-[#0F2A4A] mt-1">
            {filteredRequests.length} รายการ
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 border-l-4 border-l-green-600 shadow-sm">
          <p className="text-xs text-slate-500">อนุมัติแล้ว</p>
          <p className="text-2xl font-bold text-green-700 mt-1">
            {filteredRequests.filter((r) => r.status === "approved").length} รายการ
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 border-l-4 border-l-[#C9A227] shadow-sm">
          <p className="text-xs text-slate-500">รออนุมัติ</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {filteredRequests.filter((r) => r.status === "pending").length} รายการ
          </p>
        </div>
      </div>

      {/* ตารางรายงาน */}
      <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-[#C9A227] shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left min-w-[760px]">
          <thead className="bg-[#0F2A4A] text-[#E5C158]">
            <tr>
              <th className="px-4 py-3 font-semibold">ภาคเรียน</th>
              <th className="px-4 py-3 font-semibold">วันที่ยื่น</th>
              <th className="px-4 py-3 font-semibold">อาจารย์ผู้ขอ</th>
              <th className="px-4 py-3 font-semibold">ประเภทคำขอ</th>
              <th className="px-4 py-3 font-semibold">สถานะ</th>
              <th className="px-4 py-3 font-semibold text-right print:hidden">
                จัดการ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                  กำลังโหลดรายงาน...
                </td>
              </tr>
            ) : filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                  ไม่พบข้อมูลการขอสอนชดเชยในภาคการศึกษานี้
                </td>
              </tr>
            ) : (
              filteredRequests.map((r) => {
                const prof = r.teacher_id ? profiles[r.teacher_id] : undefined;
                return (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-[#0F2A4A]">
                      {getSemesterLabel(r.request_date)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.request_date}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#0F2A4A]">
                        {prof?.full_name || "ไม่ระบุชื่ออาจารย์"}
                      </div>
                      <div className="text-xs text-slate-500">
                        {prof?.department || r.education_level}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>{typeLabel(r.request_type)}</div>
                      {r.reason_detail && (
                        <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                          {r.reason_detail}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">{statusBadge(r.status)}</td>
                    <td className="px-4 py-3 text-right print:hidden">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setSelectedRequest(r)}
                          className="p-1.5 rounded-lg text-[#0F2A4A] hover:bg-slate-200 cursor-pointer"
                          title="ดูรายละเอียดคำขอ"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => updateStatus(r.id, "approved")}
                          className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 cursor-pointer"
                          title="อนุมัติ"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => updateStatus(r.id, "rejected")}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="ไม่อนุมัติ"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal แสดงรายละเอียดคำขอ */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden border-t-4 border-[#C9A227]">
            <div className="flex items-center justify-between px-6 py-4 bg-[#0F2A4A] text-white">
              <h2 className="font-bold text-[#E5C158]">
                รายละเอียดคำขอ #{selectedRequest.id}
              </h2>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-sm text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-[#0F2A4A]">อาจารย์ผู้ขอ:</span>
                <span>
                  {(selectedRequest.teacher_id &&
                    profiles[selectedRequest.teacher_id]?.full_name) ||
                    "ไม่ระบุชื่ออาจารย์"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#0F2A4A]">วันที่ยื่นคำขอ:</span>
                <span>{selectedRequest.request_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#0F2A4A]">ภาคการศึกษา:</span>
                <span>{getSemesterLabel(selectedRequest.request_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#0F2A4A]">ระดับการศึกษา:</span>
                <span>{selectedRequest.education_level}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-[#0F2A4A]">ประเภทคำขอ:</span>
                <span>{typeLabel(selectedRequest.request_type)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-[#0F2A4A]">สถานะ:</span>
                <span>{statusBadge(selectedRequest.status)}</span>
              </div>

              <div className="pt-2">
                <p className="font-semibold text-[#0F2A4A] mb-1">
                  รายละเอียดและข้อมูลรายวิชา:
                </p>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 leading-relaxed space-y-1">
                  {selectedRequest.reason_detail
                    ? selectedRequest.reason_detail.split("|").map((line, idx) => (
                        <div key={idx}>{line.trim()}</div>
                      ))
                    : "-"}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              <Link
                href={`/teacher/requests/${selectedRequest.id}/print`}
                target="_blank"
                className="text-sm font-semibold text-[#0F2A4A] hover:text-[#C9A227] flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> ดูแบบฟอร์ม PDF
              </Link>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateStatus(selectedRequest.id, "rejected")}
                  className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 text-xs font-semibold cursor-pointer"
                >
                  ไม่อนุมัติ
                </button>
                <button
                  onClick={() => updateStatus(selectedRequest.id, "approved")}
                  className="px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 text-xs font-semibold cursor-pointer"
                >
                  อนุมัติคำขอ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}