"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Trash2 } from "lucide-react";

type Section = {
  id: number;
  section_code: string;
  major: string | null;
};

const MAJORS = [
  "ระบบสารสนเทศ",
  "วิทยาการคอมพิวเตอร์",
  "เทคโนโลยีสารสนเทศ",
  "การบัญชี",
  "การตลาด",
  "การจัดการ",
  "การเงิน",
  "บริหารธุรกิจระหว่างประเทศ",
];

export default function SectionsPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [sectionCode, setSectionCode] = useState("");
  const [major, setMajor] = useState(MAJORS[0]);
  const [filterMajor, setFilterMajor] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchSections = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("sections")
      .select("*")
      .order("id", { ascending: false });
    if (!error && data) setSections(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const filteredSections = useMemo(() => {
    if (filterMajor === "all") return sections;
    return sections.filter((s) => s.major === filterMajor);
  }, [sections, filterMajor]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionCode.trim()) return;

    const { error } = await supabase.from("sections").insert([
      { section_code: sectionCode.trim(), major },
    ]);

    if (error) {
      alert("เพิ่มห้องนักศึกษาไม่สำเร็จ: " + error.message);
      return;
    }

    setSectionCode("");
    fetchSections();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("ต้องการลบห้องนักศึกษานี้ใช่หรือไม่?")) return;
    const { error } = await supabase.from("sections").delete().eq("id", id);
    if (!error) fetchSections();
  };

  return (
    <div className="max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-2 inline-block">
          จัดการห้องนักศึกษา (Sec.)
        </h1>

        <select
          value={filterMajor}
          onChange={(e) => setFilterMajor(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0F2A4A] font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
        >
          <option value="all">สาขาวิชา: ทั้งหมด</option>
          {MAJORS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-white p-5 rounded-xl border border-slate-200 border-t-4 border-t-[#C9A227] shadow-sm mb-6 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          placeholder="รหัสห้อง/Sec. (เช่น IS 2/1, 2673181)"
          value={sectionCode}
          onChange={(e) => setSectionCode(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          required
        />
        <select
          value={major}
          onChange={(e) => setMajor(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white flex-1 focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
        >
          {MAJORS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-[#0F2A4A] hover:bg-[#193C66] text-[#E5C158] border border-[#C9A227]/40 px-5 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> เพิ่ม Sec.
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#0F2A4A] text-[#E5C158]">
            <tr>
              <th className="px-5 py-3 font-semibold">รหัสห้องนักศึกษา (Sec.)</th>
              <th className="px-5 py-3 font-semibold">สาขาวิชา</th>
              <th className="px-5 py-3 font-semibold text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={3} className="px-5 py-6 text-center text-slate-400">
                  กำลังโหลดข้อมูล...
                </td>
              </tr>
            ) : filteredSections.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-5 py-6 text-center text-slate-400">
                  ยังไม่มีข้อมูลห้องนักศึกษาในสาขานี้
                </td>
              </tr>
            ) : (
              filteredSections.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-[#0F2A4A]">
                    {s.section_code}
                  </td>
                  <td className="px-5 py-3 text-slate-700">{s.major || "-"}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDelete(s.id)}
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