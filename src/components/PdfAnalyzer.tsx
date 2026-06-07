/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { PdfDocument } from "../types";

// Extracted mock entities from PDF
interface ExtractedEntity {
  id: string;
  name: string;
  type: "person" | "location" | "weapon" | "organization";
  source: string;
  page: number;
  description: string;
}

const EXTRACTED_ENTITIES: ExtractedEntity[] = [
  { id: "e1", name: "أبو صخر الرداعي", type: "person", source: "04.pdf", page: 14, description: "تم تعيينه قائداً للقطاع الشرقي للمهربين في مأرب مطلع العام." },
  { id: "e2", name: "مخزن رملة السبعتين", type: "location", source: "04.pdf", page: 12, description: "نقطة إمداد استراتيجية مخفية تحتوي على صواريخ محمولة وقاذفات." },
  { id: "e3", name: "أبو العباس الصنعاني", type: "person", source: "09.pdf", page: 3, description: "خبير الاتصالات المسؤول عن تشفير قنوات اللاسلكي للخلية الصحراوية." },
  { id: "e4", name: "راجمات صواريخ كاتوشا", type: "weapon", source: "12.pdf", page: 22, description: "تم تأكيد تهريب قطعتين مفككتين عبر الميناء الغربي ونقلها تدريجياً لمأرب." },
  { id: "e5", name: "شركة الوفاء للصرافة", type: "organization", source: "07.pdf", page: 8, description: "الغطاء المصرفي في صنعاء المخصص لتسليم رواتب ومخصصات الوقود للمهربين." },
  { id: "e6", name: "طارق الفضلي", type: "person", source: "15.pdf", page: 19, description: "الوسيط المالي المباشر لتمويل عمليات تحرك الشاحنات الصحراوية." },
  { id: "e7", name: "ممر حريب الصحراوي", type: "location", source: "11.pdf", page: 5, description: "طريق وعر وخفي يربط الميناء الغربي بصحاري شبوة ومأرب." },
];

export default function PdfAnalyzer() {
  const [documents, setDocuments] = useState<PdfDocument[]>([
    { id: "pdf_1", name: "01.pdf - تقارير رصد الساحل الغربي للعام الماضي", status: "processed", pages: 48, extractedEntitiesCount: 15, threatAssessmentScore: 12 },
    { id: "pdf_2", name: "02.pdf - محاضر استجواب المقبوض عليهم بقطاع الحديدة", status: "processed", pages: 32, extractedEntitiesCount: 11, threatAssessmentScore: 24 },
    { id: "pdf_3", name: "03.pdf - دراسة جغرافية ممر الصبيحة ومسارات التهريب", status: "processed", pages: 72, extractedEntitiesCount: 18, threatAssessmentScore: 16 },
    { id: "pdf_4", name: "04.pdf - الأرشيف الاستخباراتي المتكامل لصحراء مأرب", status: "unprocessed", pages: 120 },
    { id: "pdf_5", name: "05.pdf - سجل الاتصالات المشفرة وإشارات اللاسلكي", status: "unprocessed", pages: 64 },
    { id: "pdf_6", name: "06.pdf - محاور تحرك الدعم واللوجستيات في الجنوب", status: "unprocessed", pages: 45 },
    { id: "pdf_7", name: "07.pdf - تعاملات شبكات الصرافة والحوالات المشبوهة", status: "unprocessed", pages: 88 },
    { id: "pdf_8", name: "08.pdf - كشف ممرات الألغام الأرضية بالساحل الشرقي", status: "unprocessed", pages: 30 },
    { id: "p_09", name: "09.pdf - رصد شُعب الرادار والمسيرات المعادية", status: "unprocessed", pages: 41 },
    { id: "p_10", name: "10.pdf - اعترافات القيادي طارق الفضلي ومخطط الدعم", status: "unprocessed", pages: 29 },
    { id: "p_11", name: "11.pdf - تفصيل ممرات الالتفاف في حجر ونقاط التجمع", status: "unprocessed", pages: 55 },
    { id: "p_12", name: "12.pdf - جرد عتاد وأسلحة المهربين المكتشفة", status: "unprocessed", pages: 110 },
    { id: "p_13", name: "13.pdf - أرشيف تقاطعات العشائر والتحالفات المحلية", status: "unprocessed", pages: 95 },
    { id: "p_14", name: "14.pdf - تقرير رصد التحشيد الشمالي الشرقي لمأرب", status: "unprocessed", pages: 80 },
    { id: "p_15", name: "15.pdf - الموجز الاستخباراتي الشامل لوحدة الأمن القومي", status: "unprocessed", pages: 150 },
  ]);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingProgress, setProcessingProgress] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [resolvedContradictions, setResolvedContradictions] = useState<boolean>(false);

  // Trigger simulated files scanning process
  const handleStartAnalysis = () => {
    setIsProcessing(true);
    setProcessingProgress(5);
    
    const interval = setInterval(() => {
      setProcessingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsProcessing(false);
          // Mark all documents as processed
          const updated = documents.map((doc) => ({
            ...doc,
            status: "processed" as const,
            extractedEntitiesCount: doc.extractedEntitiesCount || Math.floor(Math.random() * 19) + 4,
            threatAssessmentScore: doc.threatAssessmentScore || Math.floor(Math.random() * 30) + 10,
          }));
          setDocuments(updated);
          return 100;
        }
        return prev + 15;
      });
    }, 450);
  };

  // Filter entities according to query
  const filteredEntities = EXTRACTED_ENTITIES.filter((ent) => {
    const matchesSearch = ent.name.toLowerCase().includes(searchQuery.toLowerCase()) || ent.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "all" || ent.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div id="sou-pdf-analyzer-view" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* File Archive List (1 Column) */}
      <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-4 border-b border-[#232d38] pb-2">
            <h2 className="text-md font-bold text-[#f8fafc]">🗂️ ملفات الأرشيف ومحاضر الرصد (01-15)</h2>
            <span className="text-xs text-[#94a3b8] font-mono">15 مستندات منصوصة</span>
          </div>

          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {documents.map((doc) => (
              <div key={doc.id} className="p-3 bg-[#0c0f12] border border-[#232d38] rounded text-xs flex justify-between items-center">
                <div className="flex-1 min-w-0 mr-2">
                  <p className="font-bold text-[#e2e8f0] truncate">{doc.name}</p>
                  <p className="text-[10px] text-[#64748b] mt-1 font-mono">طول الملف: {doc.pages} صفحات</p>
                </div>
                <div>
                  {doc.status === "processed" ? (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold">
                      ✓ تم تحليله
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-500/10 text-[#94a3b8] border border-slate-500/30 px-1.5 py-0.5 rounded">
                      معلق الرصد
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Start Analyze action */}
        <div className="pt-4 border-t border-[#232d38] mt-4 space-y-3">
          {isProcessing ? (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#ffa726]">
                <span>🔄 جاري فحص الصفحات واستخلاص الكيانات الاستخباراتية...</span>
                <span>{processingProgress}%</span>
              </div>
              <div className="w-full bg-[#0c0f12] rounded-full h-1.5 overflow-hidden">
                <div className="bg-[#ffa726] h-1.5 transition-all" style={{ width: `${processingProgress}%` }}></div>
              </div>
            </div>
          ) : (
            <button
              onClick={handleStartAnalysis}
              className="w-full bg-[#ffa726] hover:bg-[#e09600] text-[#0a0f14] font-bold py-2.5 rounded text-xs transition-all cursor-pointer"
            >
              🚀 استئناف المسح والتحليل المعرفي الشامل لـ 15 ملفاً
            </button>
          )}
          <p className="text-[10px] text-slate-500 leading-relaxed text-center">
            * يقوم المحرك بقراءة النصوص وتحليل هوية الأشخاص والعتاد وتأشير الموقع بالخرائط آلياً.
          </p>
        </div>
      </div>

      {/* Structured Knowledge Base view (2 Columns) */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Knowledge Explorer query engine */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-[#232d38] pb-3 mb-4">
            <h2 className="text-md font-bold text-[#f8fafc]">
              🔍 مستخرج ومخزن المعرفة التفاعلي المستخلص
            </h2>
            
            {/* Type toggles filter */}
            <div className="flex gap-1">
              <button
                onClick={() => setSelectedType("all")}
                className={`text-[10px] font-bold px-2.5 py-1 rounded transition-all ${
                  selectedType === "all" ? "bg-[#ffb74d] text-[#0a0f14]" : "bg-[#0c0f12] text-[#94a3b8] border border-[#232d38]"
                }`}
              >
                الكل
              </button>
              <button
                onClick={() => setSelectedType("person")}
                className={`text-[10px] font-bold px-2.5 py-1 rounded transition-all ${
                  selectedType === "person" ? "bg-[#ffb74d] text-[#0a0f14]" : "bg-[#0c0f12] text-[#94a3b8] border border-[#232d38]"
                }`}
              >
                👤 شخصيات
              </button>
              <button
                onClick={() => setSelectedType("location")}
                className={`text-[10px] font-bold px-2.5 py-1 rounded transition-all ${
                  selectedType === "location" ? "bg-[#ffb74d] text-[#0a0f14]" : "bg-[#0c0f12] text-[#94a3b8] border border-[#232d38]"
                }`}
              >
                📍 مواقع عسكرية
              </button>
              <button
                onClick={() => setSelectedType("weapon")}
                className={`text-[10px] font-bold px-2.5 py-1 rounded transition-all ${
                  selectedType === "weapon" ? "bg-[#ffb74d] text-[#0a0f14]" : "bg-[#0c0f12] text-[#94a3b8] border border-[#232d38]"
                }`}
              >
                🚀 أسلحة وعتاد
              </button>
            </div>
          </div>

          {/* Real query search input bar */}
          <div className="mb-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="اكتب المعيار للبحث، مثال: أبو صخر، مخزن، كاتوشا..."
              className="w-full bg-[#0c0f12] border border-[#232d38] text-sm text-[#e2e8f0] p-2.5 rounded focus:outline-none focus:border-[#ffa726]"
            />
          </div>

          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
            {filteredEntities.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                لا توجد كيانات استباقية مطابقة للبحث أو أنك لم تقم ببدء المعالجات حتى الآن.
              </p>
            ) : (
              filteredEntities.map((ent) => (
                <div key={ent.id} className="p-3 bg-[#0c0f12] border border-[#232d38] rounded text-xs flex justify-between items-start gap-3 hover:border-amber-500/40 transition-all">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-normal">
                        {ent.type === "person" ? "👤" : ent.type === "location" ? "📍" : ent.type === "weapon" ? "🚀" : "🏢"}
                      </span>
                      <h4 className="font-bold text-[#ffb74d]">{ent.name}</h4>
                      <span className="text-[9px] bg-slate-500/10 text-slate-400 border border-slate-500/20 px-1 py-0.2 rounded font-mono">
                        {ent.type === "person" ? "فرد" : ent.type === "location" ? "موقع" : "عتاد عسكري"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#cbd5e1] mt-1.5 leading-relaxed">{ent.description}</p>
                  </div>
                  <div className="text-left shrink-0 text-[10px] text-[#64748b] font-mono leading-relaxed">
                    <p>الملف المصدر: {ent.source}</p>
                    <p>الصفحة: {ent.page}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Contradictions & Gaps Resolution box */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <div className="flex justify-between items-center mb-3 border-b border-[#232d38] pb-2">
            <h3 className="text-sm font-bold text-[#f8fafc] flex items-center gap-1.5 text-orange-400">
              <span>⚠️</span> حسم الغموض والتعارضات الاستخبارية المكتشفة بالملفات
            </h3>
            <span className="text-[10px] bg-orange-500/10 text-orange-400 border border-orange-500/15 px-2 py-0.5 rounded font-mono font-bold">
              تصفية التناقضات
            </span>
          </div>

          {resolvedContradictions ? (
            <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded text-emerald-300 text-xs font-bold flex items-center gap-2">
              <span>✓</span> تم تصفية كافة التناقضات المعرفية وبدء مأخذ المصلحة العليا لبيانات وزارة الدفاع.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-[#0c0f12] border border-[#2c1316] rounded text-xs leading-relaxed space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#ffb74d]">تعارض رقم (1): هوية المنسق في مأرب</span>
                  <span className="text-[9px] text-red-400 bg-red-500/10 px-1 py-0.2 rounded font-bold">تضارب شديد</span>
                </div>
                <p className="text-[#cbd5e1] text-[11px]">
                  مستند <strong>04.pdf الصفحة 14</strong> ينص على أن "أبو صخر الرداعي" هو القائد الفعلي، بينما مستند <strong>11.pdf الصفحة 5</strong> يدعي تفويض "طارق الفضلي" بكافة الصلاحيات العملياتية لشمال هيلان.
                </p>
                <div className="pt-2 border-t border-[#232d38] flex justify-end gap-2 text-[10px]">
                  <button
                    onClick={() => setResolvedContradictions(true)}
                    className="bg-[#ffb74d] hover:bg-[#e09600] text-[#0a0f14] font-bold px-3 py-1.5 rounded transition-all cursor-pointer"
                  >
                    حسم: "طارق الفضلي هو الممول المالي فقط وليس القائد" ✓
                  </button>
                </div>
              </div>

              <div className="p-3 bg-[#0c0f12] border border-[#251b14] rounded text-xs leading-relaxed space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#ffb74d]">تعارض رقم (2): إحداثيات ممر رملة السبعتين</span>
                  <span className="text-[9px] text-amber-400 bg-amber-500/10 px-1 py-0.2 rounded font-bold">إزاحة إحداثيات</span>
                </div>
                <p className="text-[#cbd5e1] text-[11px]">
                  الملف <strong>09.pdf</strong> يرصد إحداثيات المخزن عند نقطة 45.4520 شرقاً، بينما تقرير الاستجواب الأخير بالملف <strong>15.pdf</strong> ينص على إزاحته بمقدار 2 كم غرباً بسبب الألغام المكثفة.
                </p>
                <div className="pt-2 border-t border-[#232d38] flex justify-end gap-2 text-[10px]">
                  <button
                    onClick={() => setResolvedContradictions(true)}
                    className="bg-[#1e293b] hover:bg-[#334155] border border-[#2d3a4b] text-slate-200 px-3 py-1.5 rounded transition-all cursor-pointer"
                  >
                    حسم: "اعتماد الإحداثي الأخير ككونه خاضع لتحديث المسيرات" ✓
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
