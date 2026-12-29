"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Plus, Trash2 } from "lucide-react";

type Classroom = {
  id: number;
  room_name: string;
  building: string | null;
};

const BUILDINGS = ["อาคาร 32", "อาคาร 33", "อาคาร 23", "อาคาร LAB คอมพิวเตอร์", "ออนไลน์"];

export default function ClassroomsPage() {
  const [rooms, setRooms] = useState<Classroom[]>([]);
  const [roomName, setRoomName] = useState("");
  const [building, setBuilding] = useState(BUILDINGS[0]);
  const [filterBuilding, setFilterBuilding] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchRooms = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("classrooms")
      .select("*")
      .order("id", { ascending: false });
    if (!error && data) setRooms(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const filteredRooms = useMemo(() => {
    if (filterBuilding === "all") return rooms;
    return rooms.filter((r) => r.building === filterBuilding);
  }, [rooms, filterBuilding]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;

    const { error } = await supabase.from("classrooms").insert([
      { room_name: roomName.trim(), building },
    ]);

    if (error) {
      alert("เพิ่มห้องเรียนไม่สำเร็จ: " + error.message);
      return;
    }

    setRoomName("");
    fetchRooms();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("ต้องการลบห้องเรียนนี้ใช่หรือไม่?")) return;
    const { error } = await supabase.from("classrooms").delete().eq("id", id);
    if (!error) fetchRooms();
  };

  return (
    <div className="max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#0F2A4A] border-b-2 border-[#C9A227] pb-2 inline-block">
          จัดการห้องเรียน
        </h1>

        <select
          value={filterBuilding}
          onChange={(e) => setFilterBuilding(e.target.value)}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#0F2A4A] font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
        >
          <option value="all">อาคาร: ทั้งหมด</option>
          {BUILDINGS.map((b) => (
            <option key={b} value={b}>
              {b}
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
          placeholder="ชื่อห้องเรียน (เช่น LAB 102, 32-201)"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
          required
        />
        <select
          value={building}
          onChange={(e) => setBuilding(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
        >
          {BUILDINGS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-[#0F2A4A] hover:bg-[#193C66] text-[#E5C158] border border-[#C9A227]/40 px-5 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> เพิ่มห้องเรียน
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#0F2A4A] text-[#E5C158]">
            <tr>
              <th className="px-5 py-3 font-semibold">ชื่อห้องเรียน</th>
              <th className="px-5 py-3 font-semibold">อาคาร</th>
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
            ) : filteredRooms.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-5 py-6 text-center text-slate-400">
                  ยังไม่มีข้อมูลห้องเรียนในอาคารนี้
                </td>
              </tr>
            ) : (
              filteredRooms.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-[#0F2A4A]">
                    {r.room_name}
                  </td>
                  <td className="px-5 py-3 text-slate-700">
                    {r.building || "-"}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDelete(r.id)}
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