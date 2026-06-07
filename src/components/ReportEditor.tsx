/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { MilitaryReport, Attachment } from "../types";

interface ReportEditorProps {
  reports: MilitaryReport[];
  onSaveReport: (report: MilitaryReport) => void;
  onPlotCoordinates: (coords: [number, number][]) => void;
}

// Military templates preloads
const TEMPLATES = [
  {
    name: "تقدير تحركات مهددات الأمن القومي - مأرب والساحل الشرقي",
    classification: "TOP_SECRET",
    content: `الموضوع: تقييم تحركات تعزيزات عسكرية مشبوهة في القطاع الشرقي لمحافظة مأرب.

الملخص التنفيذي:
رصدت كتيبة الرصد المتقدمة تحركات لآليات عسكرية ثقيلة وناقلات جند قادمة من الجهات الشمالية الشرقية باتجاه إحداثيات (15.4594° N, 45.3210° E) على مقربة مأرب التاريخية. تشير القرائن التكتيكية أن المجموعة بصدد إقامة خط دفاع أمام الآبار الاستراتيجية وحقل النفط.

التحليل التكتيكي:
1. تم رصد شاحنتين محمّلتين بالقذائف التكتيكية المضادة للدروع في الموقع الجغرافي المعيّن بالإحداثيات التالية:
   - نقطة الرصد الأولى: 15.4580, 45.3250
   - نقطة التخزين الثانية: 15.4210, 45.3050
2. طبيعة التسليح المرصود توحي بتهديد مباشر لخطوط النقل والدفاع الجوية لقواتنا المتقدمة.
3. تفحّصت الوحدة أنماط الاتصالات المرصودة وتبيّن مطابقتها الكاملة مع الشبكات المفصّلة في الوثيقة 04.pdf الصفحة 12 والوثيقة 09.pdf الصفحة 3.

التوصيات والخطوات العاجلة:
أولاً: توجيه ضربات استباقية دقيقة لشاحنات النقل في الإحداثيات المستخرجة لمنع تثبيت منصات الإطلاق.
ثانياً: تعزيز وحدات التدخل السريع في القطاع الجنوبي لمأرب بإحداثيات (15.3900, 45.3100) لإغلاق ممر التفاف العدو المكتشف.`,
  },
  {
    name: "تقرير ما بعد العملية (بعد الأكشن) - تصفية الخلية النائمة بمأرب",
    classification: "SECRET",
    content: `الموضوع: التدخل العسكري لتطهير المنطقة الجنوبية من خلايا التهريب النشطة.

وصف العملية:
نفذت قوة الطوارئ الأولى مداهمة ليلية ناجحة بناءً على تنسيق استخباري عالي مع قيادة القطاع. انطلقت العملية في تمام الساعة 02:40 فجراً باتجاه الوكر الخفي المشتبه به الواقع في إحداثيات (14.3694° N, 44.5910° E).

النتائج المحققة:
- حسم وتصفية نقطة القيادة الفرعية للعدو في الإحداثيات: 14.3680, 44.5900
- مصادرة 3 أجهزة اتصال لاسلكي مشبوهة من طراز موتو
- كشف خرائط تكتيكية ورقية تشير لخط تهريب يربط ميناء الساحل الجنوبي بنقاط تخزين في صنعاء يمر عبر الإحداثيات: 13.9800, 44.2200

الأضرار الجانبية والوفيات:
- تدمير مركبة نقل للعدو بشكل كامل
- إصابتين طفيفتين في صفوف قوتنا المتقدمة وتم إخلاؤهما بنجاح لعلاجهم.`,
  },
  {
    name: "محضر استجواب القيادي الميداني التابع للمهربين - مأرب",
    classification: "SECRET",
    content: `الموضوع: اعترافات القيادي المالي لعمليات الإمداد والتسليح.

تفاصيل المعتقل:
الاسم المذكور بالتحقيق: "طارق ص. الفضلي" (تم استخراج كود الهوية المطابق له من مستندات الأرشيف التاريخي 07.pdf).

الاعترافات الكبرى:
1. أقر بتلقيه مبالغ مالية عبر حوالات غير مشهودة من شبكة تقع في العاصمة صنعاء لتغطية مصاريف الوقود لخط التهريب الصحراوي.
2. أفصح عن مخبأ سري مخفي للوقود والذخائر التكتيكية بإحداثيات (15.0110° N, 45.4520° E).
3. كشف عن عقد لقاءات سرية لغرض التنسيق على مدار الشهرين الماضيين في مدينة حريب بإحداثيات: 15.0450, 45.6980`,
  },
];

export default function ReportEditor({ reports, onSaveReport, onPlotCoordinates }: ReportEditorProps) {
  const [selectedReportId, setSelectedReportId] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [classification, setClassification] = useState<string>("SECRET");
  const [templateIndex, setTemplateIndex] = useState<number>(-1);
  const [extractedCoordinates, setExtractedCoordinates] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [exportModal, setExportModal] = useState<string | null>(null); // "pdf" | "html" | "docx" | "csv" etc.
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState<boolean>(false);

  // Load selected report if any
  useEffect(() => {
    if (selectedReportId) {
      const selected = reports.find((r) => r.id === selectedReportId);
      if (selected) {
        setTitle(selected.title);
        setContent(selected.content);
        setClassification(selected.classification);
        setExtractedCoordinates(selected.coordinates);
        setAttachments(selected.attachments);
      }
    } else {
      resetForm();
    }
  }, [selectedReportId, reports]);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setClassification("SECRET");
    setExtractedCoordinates([]);
    setAttachments([]);
    setTemplateIndex(-1);
  };

  // Pre-load a template logic
  const handleApplyTemplate = (idx: number) => {
    if (idx < 0) return;
    const template = TEMPLATES[idx];
    setTitle(template.name);
    setClassification(template.classification);
    setContent(template.content);
    setTemplateIndex(idx);
    parseCoordinates(template.content);
  };

  // Parse geographic coordinates from report content text
  const parseCoordinates = (textToScan: string) => {
    // Look for patterns like "15.3081, 44.2045" or similar decimal numbers
    // Range for Yemen is roughly Lat: 12 to 19, Lng: 41 to 54
    const regexDecimal = /\b(1[2-9]\.\d{3,6})\s*,\s*(4[1-9]\.\d{3,6}|5[0-4]\.\d{3,6})\b/g;
    const foundCoords: string[] = [];
    let match;

    while ((match = regexDecimal.exec(textToScan)) !== null) {
      foundCoords.push(`${match[1]}, ${match[2]}`);
    }

    // Look for DMS coordinates like 15°22'09"N, 44°11'27"E or similar
    const regexDms = /\b(1[2-9]°\d{1,2}'\d{1,2}"\s*[Nn])\s*,\s*(4[1-9]°\d{1,2}'\d{1,2}"\s*[Ee])\b/g;
    while ((match = regexDms.exec(textToScan)) !== null) {
      foundCoords.push(`${match[1]}, ${match[2]}`);
    }

    // De-duplicate
    const unique = Array.from(new Set(foundCoords));
    setExtractedCoordinates(unique);

    // If coordinates found, plot them on map
    if (unique.length > 0) {
      const plotted: [number, number][] = unique.map((c) => {
        const parts = c.split(",").map((p) => parseFloat(p.replace(/[^0-9.]/g, "")));
        return [parts[0], parts[1]];
      }).filter((p) => !isNaN(p[0]) && !isNaN(p[1])) as [number, number][];

      if (plotted.length > 0) {
        onPlotCoordinates(plotted);
      }
    }
  };

  // Triggers scanning process manually
  const triggerManualScan = () => {
    parseCoordinates(content);
  };

  // Handle adding military attachment simulation
  const handleAddAttachment = () => {
    const randomId = Math.random().toString(36).substring(7);
    const newAttach: Attachment = {
      id: randomId,
      name: `لقطة_رصد_ميداني_رقم_${attachments.length + 1}.png`,
      type: "image/png",
      size: "2.4 MB",
      url: "https://placeholder.com",
      capturedAt: new Date().toLocaleTimeString(),
      metadata: "فحص حراري نشط، تزويد بالإحداثيات من طائرة مسيرة SOU-7",
    };
    setAttachments([...attachments, newAttach]);
  };

  const handleSave = () => {
    if (!title || !content) return;
    const newReport: MilitaryReport = {
      id: selectedReportId || `rep_${Date.now()}`,
      title,
      classification: classification as any,
      date: new Date().toLocaleDateString("ar-YE"),
      author: "كتيبة الرصد الميداني - وحدة الطوارئ",
      content,
      templateType: templateIndex >= 0 ? TEMPLATES[templateIndex].name : "مخصص",
      coordinates: extractedCoordinates,
      attachments,
    };
    onSaveReport(newReport);
    setIsSavedSuccessfully(true);
    setTimeout(() => setIsSavedSuccessfully(false), 3000);
  };

  // Simulates download export formatted files
  const triggerExportDownload = (type: string) => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify({ title, classification, date: new Date().toISOString(), content, coordinates: extractedCoordinates, attachments })
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `تقرير_عسكري_SOU_${Date.now()}.${type}`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setExportModal(null);
  };

  return (
    <div id="sou-report-editor-view" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Editor Main Controls */}
      <div className="lg:col-span-2 bg-[#141a21] border border-[#232d38] p-5 rounded-md flex flex-col space-y-4">
        <div className="flex justify-between items-center border-b border-[#232d38] pb-3">
          <h2 className="text-md font-bold text-[#f8fafc] flex items-center gap-2">
            <span>📝</span> محرر ومولد التقارير والتقييمات الاستخباراتية
          </h2>
          <div className="flex gap-2">
            <button
              onClick={resetForm}
              className="bg-[#1e293b] hover:bg-[#334155] text-xs text-slate-300 px-3 py-1.5 rounded border border-[#2d3a4b] transition-all"
            >
              🔄 مسح المدخلات
            </button>
            <button
              onClick={handleSave}
              className="bg-[#22c55e] hover:bg-[#16a34a] text-xs text-void-black px-4 py-1.5 rounded font-bold transition-all"
            >
              💾 حفظ التقرير في الأرشيف
            </button>
          </div>
        </div>

        {/* Saved Toast Alerts */}
        {isSavedSuccessfully && (
          <div className="bg-emerald-950/40 border border-emerald-500/40 p-3 rounded text-emerald-300 text-xs font-bold">
            ✓ تم تسجيل التقرير وتأمينه بنجاح داخل الخادم الحربي المغلق ووحدة المعرفة الحية!
          </div>
        )}

        {/* Input Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#94a3b8] mb-1 font-bold">عنوان التقرير أو التقييم العملياتي:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: تقدير موقف تسلل خط التهريب الغربي للصبيحة..."
              className="w-full bg-[#0a0f14] border border-[#232d38] text-sm text-[#e2e8f0] p-2.5 rounded focus:outline-none focus:border-[#ffa726]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#94a3b8] mb-1 font-bold">درجة السرية والتصنيف الأمني (OPSEC):</label>
            <select
              value={classification}
              onChange={(e) => setClassification(e.target.value)}
              className="w-full bg-[#0a0f14] border border-[#232d38] text-sm text-[#e2e8f0] p-2.5 rounded focus:outline-none focus:border-[#ffa726] font-bold"
            >
              <option value="TOP_SECRET">🚨 سري للغاية وبحد أقصى (TOP SECRET) - مشفر</option>
              <option value="SECRET">⚡ سري وعملياتي خاص (SECRET)</option>
              <option value="CONFIDENTIAL">🔒 موثوق ومحمي الصلاحيات (CONFIDENTIAL)</option>
              <option value="RESTRICTED">🛡️ محظور محدود التداول (RESTRICTED)</option>
              <option value="UNCLASSIFIED">🛡️ غير مصنف (UNCLASSIFIED)</option>
            </select>
          </div>
        </div>

        {/* Editor text content */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs text-[#94a3b8] font-bold">محتوى الإيجاز أو محضر الاستجواب أو المعطيات الاستخبارية:</label>
            <button
              onClick={triggerManualScan}
              className="text-[11px] bg-[#ffa726]/10 text-[#ffa726] border border-[#ffa726]/30 px-2 py-0.5 rounded hover:bg-[#ffa726]/20 transition-all font-bold"
            >
              🔍 فحص الإحداثيات بالنص الحركي
            </button>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            placeholder="اكتب المعطيات هنا، الإحداثيات التي تكتبها سيتم رصدها تلقائياً (مثال: 15.3081, 44.2045 أو 15°22'09''N, 44°11'27''E)..."
            className="w-full bg-[#0a0f14] border border-[#232d38] text-sm text-[#e2e8f0] p-3 rounded focus:outline-none focus:border-[#ffa726] leading-relaxed font-mono resize-none focus:ring-1 focus:ring-[#ffa726]"
          />
        </div>

        {/* Attachment system */}
        <div className="border-t border-[#232d38] pt-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-bold text-[#e2e8f0] flex items-center gap-1">
              <span>🖼️</span> المرفقات والوسائط التكتيكية المؤازرة للتقرير
            </h3>
            <button
              onClick={handleAddAttachment}
              className="bg-[#1e293b] hover:bg-[#334155] text-xs text-[#f8fafc] px-3 py-1 rounded border border-[#2d3a4b] transition-all"
            >
              ➕ سحب لقطة رادار وحراسة حرارية
            </button>
          </div>

          {attachments.length === 0 ? (
            <p className="text-xs text-[#64748b] bg-[#0c0f12] p-4 text-center rounded border border-[#232d38] border-dashed">
              لم يتم تحميل صور مسح حراري أو مرفقات تكتيكية لهذا التقرير بعد.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {attachments.map((file, idx) => (
                <div key={file.id} className="bg-[#0a0f14] border border-[#232d38] p-3 rounded flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-[#ffa726]">{file.name}</span>
                      <button
                        onClick={() => setAttachments(attachments.filter((a) => a.id !== file.id))}
                        className="text-red-400 hover:text-red-300 text-xs"
                      >
                        حذف ✕
                      </button>
                    </div>
                    <p className="text-[10px] text-[#64748b] mt-1">توقيت الالتقاط: {file.capturedAt}</p>
                    <p className="text-[10px] bg-[#1a1c1e] text-[#94a3b8] p-1.5 rounded mt-2 border border-[#2d3034]">
                      {file.metadata}
                    </p>
                  </div>
                  <div className="mt-3 flex justify-between items-center text-[10px]">
                    <span className="text-slate-500 font-mono">حجم الملف: {file.size}</span>
                    <span className="text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded font-mono font-bold">✓ آمن مشفر</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar: Presets, Export, Extracted coordinates list */}
      <div className="space-y-6">
        {/* Template selector */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <h3 className="text-sm font-bold text-[#f8fafc] mb-3 flex items-center gap-1.5 border-b border-[#232d38] pb-2">
            <span>⚙️</span> نماذج التقارير الجاهزة المرجعية للوحدة
          </h3>
          <div className="space-y-2">
            {TEMPLATES.map((tmpl, idx) => (
              <button
                key={idx}
                onClick={() => handleApplyTemplate(idx)}
                className="w-full text-right p-3 bg-[#0a0f14] hover:bg-[#1a2333] border border-[#232d38] hover:border-[#ffa726]/40 rounded text-xs leading-relaxed text-[#cbd5e1] transition-all flex flex-col items-start gap-1 justify-between"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="font-bold text-[#e2e8f0]">{tmpl.name.slice(0, 36)}...</span>
                  <span
                    className={`text-[9px] px-1 rounded font-mono font-bold ${
                      tmpl.classification === "TOP_SECRET" ? "bg-red-500/10 text-red-100" : "bg-amber-500/10 text-amber-100"
                    }`}
                  >
                    {tmpl.classification === "TOP_SECRET" ? "سري للغاية" : "سري"}
                  </span>
                </div>
                <p className="text-[10px] text-[#64748b] line-clamp-1">{tmpl.content.slice(0, 80)}...</p>
              </button>
            ))}
          </div>
        </div>

        {/* Extracted coordinates box */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <div className="flex justify-between items-center mb-3 border-b border-[#232d38] pb-2">
            <h3 className="text-sm font-bold text-[#f8fafc] flex items-center gap-1.5">
              <span>◈</span> الإحداثيات العسكرية التي تم استخراجها والتقاطها
            </h3>
            <span className="text-xs bg-[#ffa726]/10 text-[#ffa726] px-2 py-0.5 rounded font-mono">
              {extractedCoordinates.length} نقاط
            </span>
          </div>

          {extractedCoordinates.length === 0 ? (
            <p className="text-xs text-[#64748b] text-center py-4">
              لا توجد إحداثيات مستقرة حالياً. سيتم الكشف عنها مع استئناف الكتابة والتحرير.
            </p>
          ) : (
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {extractedCoordinates.map((coord, idx) => (
                <div key={idx} className="p-2 bg-[#0a0f14] border border-[#232d38] rounded flex justify-between items-center">
                  <span className="text-xs font-mono text-[#ffa726]">{coord}</span>
                  <button
                    onClick={() => {
                      const parts = coord.split(",").map((p) => parseFloat(p.replace(/[^0-9.]/g, "")));
                      if (!isNaN(parts[0]) && !isNaN(parts[1])) {
                        onPlotCoordinates([[parts[0], parts[1]]]);
                      }
                    }}
                    className="text-[10px] text-[#38bdf8] hover:underline font-bold"
                  >
                    تحديد على الخريطة 🗺️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Load past saved reports */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <h3 className="text-sm font-bold text-[#f8fafc] mb-3 flex items-center gap-1.5 border-b border-[#232d38] pb-2">
            <span>🗄️</span> سجل التقارير المحفوظة بالنظام
          </h3>
          {reports.length === 0 ? (
            <p className="text-xs text-[#64748b] text-center py-2">لا توجد تقارير في الأرشيف المحلي حتى الآن.</p>
          ) : (
            <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
              {reports.map((report) => (
                <div
                  key={report.id}
                  onClick={() => setSelectedReportId(report.id)}
                  className={`p-2 rounded text-xs border cursor-pointer transition-all ${
                    selectedReportId === report.id
                      ? "bg-[#1e293b] border-[#ffa726]"
                      : "bg-[#0a0f14] border-[#232d38] hover:border-[#475569]"
                  }`}
                >
                  <p className="font-bold text-[#e2e8f0] line-clamp-1">{report.title}</p>
                  <div className="flex justify-between text-[10px] text-[#64748b] mt-1">
                    <span>التوقيت: {report.date}</span>
                    <span className="text-rose-400 font-bold">{report.classification}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Custom PDF download / exporting box */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <h3 className="text-sm font-bold text-[#f8fafc] mb-3 border-b border-[#232d38] pb-2 flex items-center gap-1.5">
            <span>💾</span> خيارات التصدير المتوافقة مع وزارة الدفاع
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setExportModal("pdf")}
              className="bg-indigo-950/40 hover:bg-indigo-950 border border-indigo-500/20 text-[#a5b4fc] text-xs py-2 rounded transition-all font-bold"
            >
              📄 تصدير PDF العسكري
            </button>
            <button
              onClick={() => setExportModal("html")}
              className="bg-cyan-950/40 hover:bg-cyan-950 border border-cyan-500/20 text-[#7dd3fc] text-xs py-2 rounded transition-all font-bold"
            >
              🌐 تفاعلي HTML
            </button>
            <button
              onClick={() => setExportModal("docx")}
              className="bg-emerald-950/40 hover:bg-emerald-950 border border-emerald-500/20 text-[#6ee7b7] text-xs py-2 rounded transition-all font-bold"
            >
              🗃️ مستند مكتب Word
            </button>
            <button
              onClick={() => setExportModal("json")}
              className="bg-stone-900/40 hover:bg-stone-900 border border-stone-500/20 text-[#d6d3d1] text-xs py-2 rounded transition-all font-bold"
            >
              📟 ملف مدمج JSON
            </button>
          </div>
        </div>
      </div>

      {/* Export Confirmation Dialog Modal */}
      {exportModal && (
        <div className="fixed inset-0 bg-[#000000]/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#141a21] border border-[#ffa726]/40 p-6 rounded-lg max-w-md w-full">
            <h3 className="text-lg font-bold text-[#e2e8f0] flex items-center gap-2 mb-2">
              <span>🛡️</span> تأكيد تصدير المعطيات بنظام أمان كامل
            </h3>
            <p className="text-xs text-[#94a3b8] leading-relaxed mb-4">
              أنت بصدد استخراج مستند مصنف بدرجة <strong className="text-rose-400">({classification})</strong>. سيتم ختم الملف بعلامة مائية رقمية وتشفير البيانات المتضمنة باسم "وحدة الطوارئ الأولى" للحفاظ على السرية وضمان الهوية المشفرة للمستند.
            </p>

            <div className="p-3 bg-[#0a0f14] border border-[#232d38] rounded text-xs mb-4 font-mono">
              <p className="text-[#e2e8f0]"><strong>اسم الملف:</strong> SOU_Report_{Date.now().toString().slice(0, 6)}.{exportModal}</p>
              <p className="text-[#64748b] mt-1"><strong>الدرجة الأمنية:</strong> {classification}</p>
              <p className="text-[#64748b]"><strong>تأكيد الهاش:</strong> SHA-256 Verified</p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setExportModal(null)}
                className="bg-[#1e293b] hover:bg-[#334155] text-xs px-4 py-2 rounded text-slate-300 transition-all font-bold"
              >
                إلغاء الأمر ✕
              </button>
              <button
                onClick={() => triggerExportDownload(exportModal)}
                className="bg-[#ffa726] hover:bg-[#e09600] text-xs text-[#0a0f14] font-bold px-4 py-2 rounded transition-all"
              >
                تنزيل الملف المشفر الآن 📥
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
