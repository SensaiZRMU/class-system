"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { GraduationCap, ShieldCheck } from "lucide-react";

type LoginRole = "teacher" | "admin";
type AuthMode = "login" | "register";

const ADMIN_EMAIL = "269345221013-st@rmutsb.ac.th";
const EMAIL_DOMAIN = "@rmutsb.ac.th";

const NAME_PREFIXES = [
  "อ.",
  "อ.ดร.",
  "ผศ.",
  "ผศ.ดร.",
  "รศ.",
  "รศ.ดร.",
  "ศ.",
  "ศ.ดร.",
  "นาย",
  "นาง",
  "นางสาว",
];

const DEPARTMENTS = [
  "ระบบสารสนเทศ",
  "วิทยาการคอมพิวเตอร์",
  "เทคโนโลยีสารสนเทศ",
  "การบัญชี",
  "การตลาด",
  "การจัดการ",
  "การเงิน",
  "บริหารธุรกิจระหว่างประเทศ",
];

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<LoginRole>("teacher");
  const [mode, setMode] = useState<AuthMode>("login");

  const [prefix, setPrefix] = useState("อ.");
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [emailUser, setEmailUser] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleRoleChange = (newRole: LoginRole) => {
    setRole(newRole);
    setMode("login");
    setErrorMsg("");
    setSuccessMsg("");
  };

  // รวมอีเมลอัตโนมัติ (ถ้าผู้ใช้เผลอพิมพ์ @rmutsb.ac.th มาด้วย จะตัดส่วนซ้ำออกให้)
  const getFullEmail = () => {
    const cleaned = emailUser.trim().toLowerCase().replace(EMAIL_DOMAIN, "");
    return cleaned.includes("@") ? cleaned : `${cleaned}${EMAIL_DOMAIN}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    const cleanEmail = getFullEmail();

    // ----- โหมดสมัครสมาชิก (อนุญาตเฉพาะอาจารย์) -----
    if (mode === "register" && role === "teacher") {
      if (cleanEmail === ADMIN_EMAIL) {
        setErrorMsg("ไม่สามารถใช้อีเมลผู้ดูแลระบบสมัครเป็นอาจารย์ได้");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      });

      if (error) {
        setErrorMsg("สมัครสมาชิกไม่สำเร็จ: " + error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        const displayName = `${prefix} ${fullName.trim()}`.trim();
        const { error: profileError } = await supabase.from("profiles").insert([
          {
            id: data.user.id,
            full_name: displayName,
            department,
            role: "teacher",
          },
        ]);

        if (profileError) {
          setErrorMsg("บันทึกข้อมูลอาจารย์ไม่สำเร็จ: " + profileError.message);
          setLoading(false);
          return;
        }
      }

      setSuccessMsg(
        `สมัครสมาชิกสำเร็จ! (${cleanEmail}) ข้อมูลถูกบันทึกลง Supabase แล้ว สามารถเข้าสู่ระบบได้เลย`
      );
      setMode("login");
      setFullName("");
      setPassword("");
      setLoading(false);
      return;
    }

    // ----- โหมดเข้าสู่ระบบ -----
    if (role === "admin" && cleanEmail !== ADMIN_EMAIL) {
      setErrorMsg("อนุญาตเฉพาะอีเมลผู้ดูแลระบบที่กำหนดเท่านั้น");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      setErrorMsg("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      setLoading(false);
      return;
    }

    if (data.user) {
      if (role === "admin") {
        router.push("/admin/courses");
      } else {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

        if (profile?.role === "admin") {
          await supabase.auth.signOut();
          setErrorMsg("บัญชีนี้เป็นผู้ดูแลระบบ กรุณาเลือกแท็บผู้ดูแลระบบ");
          setLoading(false);
          return;
        }
        router.push("/teacher/requests");
      }
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen w-full relative flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-slate-100">
      {/* พื้นหลัง Split ซ้ายสีกรมท่า ขวาสีขาว */}
      <div className="hidden md:block absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-[#0F2A4A] via-[#15355C] to-[#08172A]" />
      <div className="hidden md:block absolute inset-y-0 right-0 w-1/2 bg-white" />

      {/* การ์ดหลักตรงกลาง */}
      <div className="relative z-10 w-full max-w-4xl min-h-[580px] bg-white rounded-2xl shadow-[0_20px_60px_rgba(15,42,74,0.22)] overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-slate-200/60">
        
        {/* ฝั่งซ้าย: กรมท่า-ทอง พร้อมลวดลายเรขาคณิตและคลื่น */}
        <div className="relative p-10 flex flex-col justify-center bg-gradient-to-br from-[#0F2A4A] via-[#163B66] to-[#091A2E] text-white overflow-hidden">
          <div className="absolute top-12 right-10 w-2 h-2 rounded-full bg-[#E5C158]" />
          <div className="absolute bottom-24 left-12 w-1.5 h-1.5 rounded-full bg-white/80" />
          <div className="absolute top-1/3 left-10 w-12 h-[1px] bg-[#C9A227]/40 -rotate-45" />
          <div className="absolute top-14 left-24 flex gap-1 -rotate-45 opacity-40">
            <span className="w-[2px] h-5 bg-[#E5C158]" />
            <span className="w-[2px] h-5 bg-[#E5C158]" />
            <span className="w-[2px] h-5 bg-[#E5C158]" />
            <span className="w-[2px] h-5 bg-[#E5C158]" />
          </div>

          <svg
            className="absolute bottom-0 left-0 w-full h-36 opacity-25 pointer-events-none"
            viewBox="0 0 400 150"
            preserveAspectRatio="none"
          >
            <path
              d="M0,150 L0,100 Q60,30 130,95 T260,80 T400,120 L400,150 Z"
              fill="#C9A227"
            />
            <path
              d="M0,150 L0,120 Q90,60 180,115 T350,90 L400,110 L400,150 Z"
              fill="#08172A"
            />
          </svg>

          <div className="relative z-10">
            <p className="text-2xl font-light text-[#E5D399] tracking-wide">
              Hello!
            </p>
            <h1 className="text-4xl font-bold leading-tight mt-1">
              Have a <br />
              <span className="text-[#E5C158]">GOOD DAY</span>
            </h1>
            <div className="w-12 h-1 bg-[#C9A227] rounded-full mt-5 mb-4" />
            <p className="text-sm text-slate-200 leading-relaxed max-w-xs">
              ระบบแลกชั่วโมงสอน / จัดสอนแทน / สอนชดเชย
              <br />
              มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ
            </p>
          </div>
        </div>

        {/* ฝั่งขวา: ฟอร์ม Login / Register */}
        <div className="relative p-8 sm:p-10 flex flex-col justify-center bg-white">
          <div className="absolute -top-12 -right-12 w-28 h-28 rounded-full border border-[#0F2A4A]/20 flex items-center justify-center pointer-events-none">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0F2A4A] to-[#C9A227]" />
          </div>

          <div className="max-w-sm w-full mx-auto relative z-10">
            <h2 className="text-3xl font-bold text-[#0F2A4A] text-center">
              {mode === "register" ? "Sign Up" : "Login"}
            </h2>
            <p className="text-xs text-slate-500 text-center mt-1 mb-5">
              {mode === "register"
                ? "สมัครสมาชิกสำหรับอาจารย์เท่านั้น"
                : role === "teacher"
                ? "เข้าสู่ระบบสำหรับอาจารย์"
                : "เข้าสู่ระบบสำหรับผู้ดูแลระบบ"}
            </p>

            {/* ปุ่มสลับบทบาท: อาจารย์ / ผู้ดูแลระบบ */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200 mb-5">
              <button
                type="button"
                onClick={() => handleRoleChange("teacher")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  role === "teacher"
                    ? "bg-[#0F2A4A] text-[#E5C158] shadow-sm"
                    : "text-slate-500 hover:text-[#0F2A4A]"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                อาจารย์
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange("admin")}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  role === "admin"
                    ? "bg-[#0F2A4A] text-[#E5C158] shadow-sm"
                    : "text-slate-500 hover:text-[#0F2A4A]"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                ผู้ดูแลระบบ
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs text-center">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs text-center">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && role === "teacher" && (
                <>
                  {/* คำนำหน้าชื่อ (Dropdown) + ชื่อ-นามสกุล */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      คำนำหน้า / ชื่อ-นามสกุล อาจารย์
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={prefix}
                        onChange={(e) => setPrefix(e.target.value)}
                        className="w-24 px-2 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C9A227] focus:border-[#0F2A4A] cursor-pointer"
                      >
                        {NAME_PREFIXES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="เช่น สมชาย ใจดี"
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C9A227] focus:border-[#0F2A4A]"
                        required
                      />
                    </div>
                  </div>

                  {/* สาขาวิชา (Dropdown) */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      สาขาวิชา
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C9A227] focus:border-[#0F2A4A] cursor-pointer"
                      required
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* Email เติม @rmutsb.ac.th ให้อัตโนมัติ */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Email
                </label>
                <div className="flex rounded-lg border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-[#C9A227] focus-within:border-[#0F2A4A]">
                  <input
                    type="text"
                    value={emailUser}
                    onChange={(e) => setEmailUser(e.target.value)}
                    placeholder={
                      role === "teacher" ? "teacher" : "269345221013-st"
                    }
                    className="flex-1 min-w-0 px-3 py-2 text-sm text-slate-800 focus:outline-none"
                    required
                  />
                  <span className="px-3 py-2 bg-slate-100 border-l border-slate-200 text-xs font-medium text-[#0F2A4A] flex items-center select-none">
                    {EMAIL_DOMAIN}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  minLength={mode === "register" ? 6 : undefined}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#C9A227] focus:border-[#0F2A4A]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#0F2A4A] to-[#193C66] hover:from-[#163B66] hover:to-[#0F2A4A] text-[#E5C158] font-bold text-base shadow-md border border-[#C9A227]/40 transition-all cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? "กำลังดำเนินการ..."
                  : mode === "register"
                  ? "สมัครสมาชิก (อาจารย์)"
                  : role === "teacher"
                  ? "Login (อาจารย์)"
                  : "Login (ผู้ดูแลระบบ)"}
              </button>
            </form>

            {/* ลิงก์สลับไปสมัครสมาชิก เฉพาะแท็บอาจารย์เท่านั้น */}
            {role === "teacher" && (
              <div className="mt-5 text-center text-xs text-slate-500">
                {mode === "login" ? (
                  <>
                    ยังไม่มีบัญชีอาจารย์?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("register");
                        setErrorMsg("");
                        setSuccessMsg("");
                      }}
                      className="font-semibold text-[#0F2A4A] hover:text-[#C9A227] underline underline-offset-2 cursor-pointer"
                    >
                      สมัครสมาชิก
                    </button>
                  </>
                ) : (
                  <>
                    มีบัญชีอยู่แล้ว?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setErrorMsg("");
                        setSuccessMsg("");
                      }}
                      className="font-semibold text-[#0F2A4A] hover:text-[#C9A227] underline underline-offset-2 cursor-pointer"
                    >
                      กลับไปเข้าสู่ระบบ
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}