"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Printer, ArrowLeft } from "lucide-react";

type RequestDetail = {
  id: number;
  teacher_id: string | null;
  request_date: string;
  education_level: string;
  request_type: string;
  reason_detail: string | null;
  status: string;
};

type ParsedDetail = {
  reason: string;
  course: string;
  sec: string;
  originalDate: string;
  makeupDate: string;
  time: string;
  room: string;
};

const THAI_MONTHS = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

const THAI_DAYS = [
  "อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์",
];

function parseThaiDate(dateStr?: string) {
  if (!dateStr) return { dayName: "................", day: "........", month: "........", year: "........", short: "" };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { dayName: "................", day: "........", month: "........", year: "........", short: dateStr };
  const day = d.getDate();
  const month = THAI_MONTHS[d.getMonth()];
  const year = d.getFullYear() + 543;
  const dayName = THAI_DAYS[d.getDay()];
  return {
    dayName,
    day: String(day),
    month,
    year: String(year),
    short: `${day} ${month} ${String(year).slice(-2)}`,
  };
}

function parseReasonDetail(raw: string | null): ParsedDetail {
  const result: ParsedDetail = {
    reason: "",
    course: "",
    sec: "",
    originalDate: "",
    makeupDate: "",
    time: "",
    room: "",
  };
  if (!raw) return result;

  const parts = raw.split("|").map((p) => p.trim());
  for (const part of parts) {
    if (part.startsWith("วิชา:")) result.course = part.replace("วิชา:", "").trim();
    else if (part.startsWith("Sec:")) result.sec = part.replace("Sec:", "").trim();
    else if (part.startsWith("วันที่งดสอน:")) result.originalDate = part.replace("วันที่งดสอน:", "").trim();
    else if (part.startsWith("วันที่สอนชดเชย:")) result.makeupDate = part.replace("วันที่สอนชดเชย:", "").trim();
    else if (part.startsWith("เวลา:")) result.time = part.replace("เวลา:", "").trim();
    else if (part.startsWith("ห้อง:")) result.room = part.replace("ห้อง:", "").trim();
    else if (!result.reason) result.reason = part;
  }
  return result;
}

function calcHours(timeRange: string): string {
  const match = timeRange.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return "";
  const start = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  const end = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
  if (end <= start) return "";
  const diff = (end - start) / 60;
  return Number.isInteger(diff) ? String(diff) : diff.toFixed(1);
}

const CheckBox = ({ checked }: { checked: boolean }) => (
  <span className="inline-flex items-center justify-center w-3.5 h-3.5 border border-black text-[10px] leading-none font-bold mr-1 align-middle">
    {checked ? "✓" : ""}
  </span>
);

export default function PrintRequestPage() {
  const params = useParams();
  const id = params?.id;
  const [req, setReq] = useState<RequestDetail | null>(null);
  const [teacherName, setTeacherName] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      const { data } = await supabase
        .from("makeup_requests")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setReq(data);
        if (data.teacher_id) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("full_name, department")
            .eq("id", data.teacher_id)
            .single();
          if (profile) {
            setTeacherName(profile.full_name || "");
            setDepartment(profile.department || "");
          }
        }
      }
      setLoading(false);
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return <div className="p-10 text-center text-slate-500">กำลังเตรียมเอกสาร PDF...</div>;
  }

  if (!req) {
    return <div className="p-10 text-center text-red-500">ไม่พบข้อมูลแบบฟอร์มนี้</div>;
  }

  const parsed = parseReasonDetail(req.reason_detail);
  const reqDateObj = parseThaiDate(req.request_date);
  const origDateObj = parseThaiDate(parsed.originalDate);
  const makeupDateObj = parseThaiDate(parsed.makeupDate);
  const hours = calcHours(parsed.time);

  const isBachelorRegular =
    req.education_level === "ปริญญาตรี" || req.education_level.includes("ภาคปกติ");
  const isBachelorWeekend = req.education_level.includes("ภาคสมทบ");
  const isVocational = req.education_level === "ปวช.";
  const isHighVocational = req.education_level === "ปวส.";

  const renderTable = (withData: boolean) => (
    <table className="w-full border-collapse border border-black text-[11px] leading-tight">
      <thead>
        <tr>
          <th rowSpan={2} className="border border-black p-1 w-[11%] font-normal">Sec.</th>
          <th rowSpan={2} className="border border-black p-1 w-[9%] font-normal">ห้องเรียน</th>
          <th rowSpan={2} className="border border-black p-1 w-[9%] font-normal">เวลา<br />สอน</th>
          <th rowSpan={2} className="border border-black p-1 w-[7%] font-normal">จำนวน<br />ชม.<br />สอน</th>
          <th rowSpan={2} className="border border-black p-1 w-[20%] font-normal">ชื่อวิชา</th>
          <th colSpan={2} className="border border-black p-1 font-normal">ผู้สอนแทน/ชดเชย</th>
          <th colSpan={4} className="border border-black p-1 font-normal">ผู้ขอแลกจะสอน</th>
        </tr>
        <tr>
          <th className="border border-black p-1 w-[11%] font-normal">ชื่อ</th>
          <th className="border border-black p-1 w-[8%] font-normal">ลายเซ็น</th>
          <th className="border border-black p-1 w-[10%] font-normal">วัน/เดือน/ปี</th>
          <th className="border border-black p-1 w-[6%] font-normal">เวลา<br />สอน</th>
          <th className="border border-black p-1 w-[5%] font-normal">จำนวน<br />ชม. สอน</th>
          <th className="border border-black p-1 w-[7%] font-normal">ห้องเรียน</th>
        </tr>
      </thead>
      <tbody>
        {[0, 1, 2, 3].map((rowIndex) => {
          const show = withData && rowIndex === 0;
          return (
            <tr key={rowIndex} className="h-8 text-center align-middle">
              <td className="border border-black px-1">{show ? parsed.sec : ""}</td>
              <td className="border border-black px-1">{show ? parsed.room : ""}</td>
              <td className="border border-black px-1">{show ? parsed.time.replace(" น.", "") : ""}</td>
              <td className="border border-black px-1">{show ? hours : ""}</td>
              <td className="border border-black px-1 text-left">{show ? parsed.course : ""}</td>
              <td className="border border-black px-1">{show ? teacherName : ""}</td>
              <td className="border border-black px-1"></td>
              <td className="border border-black px-1">{show ? makeupDateObj.short : ""}</td>
              <td className="border border-black px-1">{show ? parsed.time.replace(" น.", "") : ""}</td>
              <td className="border border-black px-1">{show ? hours : ""}</td>
              <td className="border border-black px-1">{show ? parsed.room : ""}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6 print:bg-white print:p-0">
      {/* แถบปุ่มควบคุม (ซ่อนตอนสั่งพิมพ์ / Save as PDF) */}
      <div className="max-w-[210mm] mx-auto mb-4 flex items-center justify-between print:hidden">
        <Link
          href="/teacher/requests"
          className="flex items-center gap-2 text-sm text-[#0F2A4A] hover:text-[#C9A227] font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> กลับหน้ารายการ
        </Link>
        <button
          onClick={() => window.print()}
          className="bg-[#0F2A4A] hover:bg-[#193C66] text-[#E5C158] border border-[#C9A227]/40 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <Printer className="w-4 h-4" /> Export PDF / พิมพ์เอกสาร
        </button>
      </div>

      {/* ตัวแบบฟอร์มขนาด A4 */}
      <div className="max-w-[210mm] min-h-[297mm] mx-auto bg-white px-10 py-8 shadow-md print:shadow-none print:px-8 print:py-6 text-black text-[13px] leading-relaxed">
        {/* หัวกระดาษ */}
        <div className="text-center mb-3">
          <h1 className="text-base font-bold">
            เอกสารแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย
          </h1>
          <p className="text-sm font-semibold">
            มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ
          </p>
        </div>

        {/* วันที่ */}
        <div className="text-right mb-3 text-[12px]">
          <span>วันที่ </span>
          <span className="inline-block min-w-[32px] border-b border-dotted border-black text-center">
            {reqDateObj.day}
          </span>
          <span> เดือน </span>
          <span className="inline-block min-w-[48px] border-b border-dotted border-black text-center">
            {reqDateObj.month}
          </span>
          <span> พ.ศ. </span>
          <span className="inline-block min-w-[44px] border-b border-dotted border-black text-center">
            {reqDateObj.year}
          </span>
        </div>

        {/* เรียน / ข้าพเจ้า / ระดับ */}
        <div className="space-y-1.5 text-[12.5px]">
          <p>
            <strong className="font-semibold">เรียน</strong>{" "}
            รองคณบดีด้านวิชาการและวิจัย คณะบริหารธุรกิจและเทคโนโลยีสารสนเทศ
          </p>

          <p className="pl-8">
            ข้าพเจ้า นาย/นาง/นางสาว{" "}
            <span className="inline-block min-w-[200px] border-b border-dotted border-black text-center px-2">
              {teacherName || ""}
            </span>{" "}
            มีความประสงค์ขออนุญาต
          </p>

          <p className="pl-8 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>ระดับ</span>
            <span><CheckBox checked={isVocational} /> ปวช.</span>
            <span><CheckBox checked={isHighVocational} /> ปวส.</span>
            <span><CheckBox checked={isBachelorRegular} /> ปริญญาตรี ภาคปกติ</span>
            <span><CheckBox checked={isBachelorWeekend} /> ปริญญาตรี ภาคสมทบ</span>
          </p>

          {/* ประเภทคำขอ */}
          <p className="pl-8">
            <CheckBox checked={req.request_type === "substitute"} />
            จัดสอนแทนเนื่องจาก นาย/นาง/นางสาว{" "}
            <span className="inline-block min-w-[175px] border-b border-dotted border-black">
              {req.request_type === "substitute" ? "\u00A0" : "\u00A0"}
            </span>{" "}
            ลาหยุดราชการจำนวน{" "}
            <span className="inline-block min-w-[30px] border-b border-dotted border-black text-center">
              &nbsp;
            </span>{" "}
            วัน
          </p>

          <div className="pl-8 space-y-1">
            <p>
              <CheckBox checked={req.request_type === "official_duty"} />
              <strong>แลกชั่วโมงสอน/สอนชดเชย</strong> เนื่องจากไปราชการ
            </p>
            <p className="pl-5">
              เรื่อง{" "}
              <span className="inline-block min-w-[360px] border-b border-dotted border-black px-2">
                {req.request_type === "official_duty" ? parsed.reason : ""}
              </span>{" "}
              (แนบหลักฐาน)
            </p>
            <p className="pl-5">
              สถานที่{" "}
              <span className="inline-block min-w-[290px] border-b border-dotted border-black">
                &nbsp;
              </span>{" "}
              จำนวน{" "}
              <span className="inline-block min-w-[36px] border-b border-dotted border-black text-center">
                {req.request_type === "official_duty" ? "1" : ""}
              </span>{" "}
              วัน
            </p>
          </div>

          <div className="pl-8 space-y-1">
            <p>
              <CheckBox checked={req.request_type === "personal_reason"} />
              เนื่องจากได้งดสอนเพราะมีเหตุจำเป็น ไม่สามารถแลกชั่วโมงสอนได้ตามที่กำหนดในตารางสอนปริญญาตรี
            </p>
            <p className="pl-5">
              ภาคสมทบ (ระบุเหตุจำเป็น){" "}
              <span className="inline-block min-w-[310px] border-b border-dotted border-black px-2">
                {req.request_type === "personal_reason" ? parsed.reason : ""}
              </span>
            </p>
          </div>

          <p className="pl-8 pt-2">จึงเรียนมาเพื่อโปรดอนุญาต</p>
        </div>

        {/* ลายเซ็นผู้ขอ */}
        <div className="text-right pr-6 mt-5 mb-4 text-[12px]">
          <p>
            ลงชื่อ{" "}
            <span className="inline-block w-40 border-b border-dotted border-black">
              &nbsp;
            </span>{" "}
            ผู้ขอแลกชั่วโมง/จัดสอนแทน/สอนชดเชย
          </p>
        </div>

        {/* รายละเอียดตารางที่ 1 */}
        <div className="mb-2 text-[12px]">
          <p className="pl-8 flex flex-wrap items-center gap-x-2">
            <span>รายละเอียด</span>
            <span>ระดับ</span>
            <span><CheckBox checked={isVocational} /> ปวช.</span>
            <span><CheckBox checked={isHighVocational} /> ปวส.</span>
            <span><CheckBox checked={isBachelorRegular} /> ปริญญาตรี ภาคปกติ</span>
            <span><CheckBox checked={isBachelorWeekend} /> ปริญญาตรี ภาคสมทบ</span>
          </p>
          <p className="pl-16 mt-1">
            วัน{" "}
            <span className="inline-block min-w-[70px] border-b border-dotted border-black text-center">
              {origDateObj.dayName !== "................" ? origDateObj.dayName : ""}
            </span>{" "}
            ที่{" "}
            <span className="inline-block min-w-[35px] border-b border-dotted border-black text-center">
              {origDateObj.day !== "........" ? origDateObj.day : ""}
            </span>{" "}
            เดือน{" "}
            <span className="inline-block min-w-[55px] border-b border-dotted border-black text-center">
              {origDateObj.month !== "........" ? origDateObj.month : ""}
            </span>{" "}
            พ.ศ.{" "}
            <span className="inline-block min-w-[48px] border-b border-dotted border-black text-center">
              {origDateObj.year !== "........" ? origDateObj.year : ""}
            </span>
          </p>
        </div>

        {renderTable(true)}

        {/* รายละเอียดตารางที่ 2 (เผื่อเขียนเพิ่ม / ต่อรายการ) */}
        <div className="mt-4 mb-2 text-[12px]">
          <p className="pl-16">
            วัน{" "}
            <span className="inline-block min-w-[70px] border-b border-dotted border-black">&nbsp;</span>{" "}
            ที่{" "}
            <span className="inline-block min-w-[35px] border-b border-dotted border-black">&nbsp;</span>{" "}
            เดือน{" "}
            <span className="inline-block min-w-[55px] border-b border-dotted border-black">&nbsp;</span>{" "}
            พ.ศ.{" "}
            <span className="inline-block min-w-[48px] border-b border-dotted border-black">&nbsp;</span>
          </p>
        </div>

        {renderTable(false)}

        {/* ส่วนเห็นสมควรอนุญาต */}
        <div className="mt-6 space-y-2 text-[12px]">
          <p className="font-semibold">เห็นสมควรอนุญาต</p>
          <p>
            ลงชื่อ{" "}
            <span className="inline-block w-44 border-b border-dotted border-black">&nbsp;</span>{" "}
            หัวหน้าสาขาวิชา{" "}
            <span className="inline-block min-w-[120px] border-b border-dotted border-black px-2 text-center">
              {department}
            </span>{" "}
            ( ......../......../........ )
          </p>
          <p>
            ลงชื่อ{" "}
            <span className="inline-block w-44 border-b border-dotted border-black">&nbsp;</span>{" "}
            รองคณบดี
          </p>
          <p className="pl-6">(นางสาวอโณทัย ทิพเนตร) วันที่ ......../......../........</p>
        </div>

        {/* หมายเหตุ */}
        <div className="mt-5 text-[11px] leading-snug space-y-0.5">
          <p>
            <strong>หมายเหตุ</strong>{" "}
            1. การแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ต้องยื่นล่วงหน้าก่อนวันทำการสอน ห้ามทำการแลกชั่วโมงย้อนหลัง
          </p>
          <p className="pl-11">
            2. หากมีการแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ควรได้รับการอนุญาตก่อนวันทำการสอน
          </p>
          <p className="pl-11">
            3. กรณีมีการจัดสอนแทนต้องเป็นหัวหน้าสาขาวิชาเป็นผู้เขียนจัดสอนแทนเท่านั้น
          </p>
          <p className="pl-11">
            4. กรณีไปราชการ หรือวันหยุดขัตฤกษ์ ต้องยื่นเอกสารการแลกชั่วโมงสอน/จัดสอนแทน/สอนชดเชย ก่อนล่วงหน้า
          </p>
        </div>
      </div>
    </div>
  );
}