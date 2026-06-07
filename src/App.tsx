/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { MilitaryReport, MapSymbol, ProactiveAlert, ActiveInference } from "./types";
import Dashboard from "./components/Dashboard";
import ReportEditor from "./components/ReportEditor";
import MilitaryMap from "./components/MilitaryMap";
import DiagramBuilder from "./components/DiagramBuilder";
import PdfAnalyzer from "./components/PdfAnalyzer";
import IconNexus from "./components/IconNexus";
import SecuritySettings from "./components/SecuritySettings";
import SdkExplorer from "./components/SdkExplorer";

// Initializing beautiful mock database with tactical relevance
const INITIAL_REPORTS: MilitaryReport[] = [
  {
    id: "rep_101",
    title: "تقرير استخباراتي: رصد تحركات تسلل مشبوهة بصحراء حريب",
    classification: "SECRET",
    date: "2026-06-05",
    author: "كتيبة الرصد الميداني - وحدة الطوارئ",
    content: "تم رصد تحركات ليلية لمركبتين رباعية الدفع محملة بصناديق مجهولة تعبر المحور الجنوبي لمدينة حريب وتتجه لتفريغ الحمولات في مغارة صحراوية بإحداثيات 15.0110, 45.4520. يتوافق هذا مع وتيرة التهريب المتضمنة بالوثيقة التاريخية 12.pdf.",
    templateType: "تقدير موقف",
    coordinates: ["15.0110, 45.4520"],
    attachments: []
  },
  {
    id: "rep_102",
    title: "محضر استماع: إفادة مرشد قطاع الصبيحة الغربي",
    classification: "CONFIDENTIAL",
    date: "2026-06-01",
    author: "الكتيبة الثالثة - قوات الحدود",
    content: "أفاد المرشد بظهور خلايا نائمة فرعية بمحيط الساحل الغربي تسعى لتأمين ممرات ترابية التفافية لتمرير المخصصات المالية المهربة عبر شبكة صرافة محلية.",
    templateType: "محضر رصد",
    coordinates: ["14.7979, 42.9530"],
    attachments: []
  }
];

const INITIAL_SYMBOLS: MapSymbol[] = [
  { id: "sym_001", type: "command", affiliation: "FRIEND", lat: 15.3081, lng: 44.2045, label: "مقر القيادة - صنعاء", size: 24 },
  { id: "sym_002", type: "infantry", affiliation: "FRIEND", lat: 15.4594, lng: 45.3210, label: "كتيبة الطوارئ - مأرب", size: 24 },
  { id: "sym_003", type: "artillery", affiliation: "HOSTILE", lat: 14.7979, lng: 42.9530, label: "موقع مدفعية مشتبه", size: 24 },
];

const INITIAL_ALERTS: ProactiveAlert[] = [
  {
    id: "alt_1",
    type: "contradiction",
    title: "تناقض مالي تكتيكي حرج من المستندات",
    message: "رصد نظام وعي ICON تضارباً استخبارياً بين الملف 04 والجريدة اليومية بالملف 15 حول الحسابات المصرفية المشبوهة لـ 'طارق الفضلي' في تمويل شاحنات مأرب.",
    timestamp: "18:22:15",
    urgency: "CRITICAL"
  },
  {
    id: "alt_2",
    type: "match",
    title: "تطابق محاور التهريب الصحراوية المكتشفة",
    message: "تطابق كامل بنسبة 93% بين الإحداثيات الواردة بإفادة استجواب الأمس ومظهر الإيجاز التاريخي بالملف 09 الصفحة 3 حول ممرات رملة السبعتين.",
    timestamp: "17:45:00",
    urgency: "HIGH"
  },
  {
    id: "alt_3",
    type: "threat_spike",
    title: "رصد تشويش لاسلكي كهرومغناطيسي",
    message: "رصدت دورية الإشارات طاقة إرسال عالية ومتقطعة بمعدل مشبوه في القطاع الشرقي، تثير احتمالية إعداد منصات تحرك جديدة.",
    timestamp: "15:10:30",
    urgency: "MEDIUM"
  }
];

const INITIAL_INFERENCES: ActiveInference[] = [
  {
    id: "inf_1",
    title: "احتمالية إنشاء وكر إمداد صحراوي بديل",
    probability: 85,
    description: "استناداً على تحركات الآليات الأخيرة المذكورة بـ 04.pdf الصفحة 14، يرجح بنسبة كبيرة إقدام العدو على إزاحة مخازن السلاح بمقدار 2 كم غرب هيلان.",
    evidence: ["تطابق ترددات الاتصال المكتشفة", "إفادة المرشد بقطاع حريب الصحراوي", "رصد صهاريج نقل مشبوهة"]
  },
  {
    id: "inf_2",
    title: "تفعيل الغطاء المالي للخلية للانسحاب التكتيكي",
    probability: 72,
    description: "تشير مصفوفة المطابقة لشبكات التحويلات المالية بالوثيقة 07 وقوع قفزة تحويلات نشطة لتمهيد ميزانية هروب قادة الخلية باتجاه الساحل الشرقي.",
    evidence: ["صرف رواتب استثنائية لمجموعات الاستطلاع", "مطابقة حوالات شركة الوفاء للصرافة"]
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [reports, setReports] = useState<MilitaryReport[]>(INITIAL_REPORTS);
  const [symbols, setSymbols] = useState<MapSymbol[]>(INITIAL_SYMBOLS);
  const [proactiveAlerts, setProactiveAlerts] = useState<ProactiveAlert[]>(INITIAL_ALERTS);
  const [activeInferences, setActiveInferences] = useState<ActiveInference[]>(INITIAL_INFERENCES);
  const [pdfProcessedCount, setPdfProcessedCount] = useState<number>(3); // Mock processed count initially, can be updated in analyzer tab

  // Screen size auto-detection states
  const [screenWidth, setScreenWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 1024);
  const [screenHeight, setScreenHeight] = useState<number>(typeof window !== "undefined" ? window.innerHeight : 768);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [deviceCategory, setDeviceCategory] = useState<string>("حاسوب");

  // Current system clock
  const [systemTime, setSystemTime] = useState<string>("");

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      setScreenWidth(width);
      setScreenHeight(height);
      
      // Determine device category
      if (width < 640) {
        setDeviceCategory("📱 هاتف محمول مدمج");
      } else if (width < 1024) {
        setDeviceCategory("📟 لوح ذكي متكامل");
      } else if (width < 1440) {
        setDeviceCategory("💻 حاسوب لوحي تكتيكي");
      } else {
        setDeviceCategory("🖥️ محطة رصد وتحليل فائقة");
      }
    };
    
    // Call once initially
    handleResize();
    
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    // Keep a ticking clock matching Yemeni Standard local time (UTC+3 typically, here using current real metadata time)
    const updateTime = () => {
      const now = new Date();
      setSystemTime(now.toLocaleTimeString("ar-YE", { hour12: false }) + " بتوقيت صنعاء");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Set up auto-prefill processed files count after 4 seconds of idle usage simulation to enrich dashboard
  useEffect(() => {
    const timer = setTimeout(() => {
      setPdfProcessedCount(15); // Auto-enriches once loaded
    }, 12000);
    return () => clearTimeout(timer);
  }, []);

  // Action methods
  const handleSaveReport = (newReport: MilitaryReport) => {
    // Check if report exists
    const idx = reports.findIndex((r) => r.id === newReport.id);
    if (idx >= 0) {
      const updated = [...reports];
      updated[idx] = newReport;
      setReports(updated);
    } else {
      setReports([newReport, ...reports]);
    }

    // Automatically generate a matching tactical map symbol when coordinate is captured in a report!
    if (newReport.coordinates.length > 0) {
      const coordStr = newReport.coordinates[0];
      const parts = coordStr.split(",").map((p) => parseFloat(p.replace(/[^0-9.]/g, "")));
      if (!isNaN(parts[0]) && !isNaN(parts[1])) {
        const customSym: MapSymbol = {
          id: `sym_rep_${Date.now()}`,
          type: "ambush",
          affiliation: "HOSTILE",
          lat: parts[0],
          lng: parts[1],
          label: `رصد: ${newReport.title.slice(0, 18)}...`,
          size: 24
        };
        setSymbols((prev) => [...prev, customSym]);
      }
    }
  };

  const handlePlotCoordinates = (coords: [number, number][]) => {
    // Navigate to map and focus
    setActiveTab("maps");
    coords.forEach(([lat, lng], index) => {
      const newSym: MapSymbol = {
        id: `sym_plot_${Date.now()}_${index}`,
        type: "infantry",
        affiliation: "HOSTILE",
        lat,
        lng,
        label: `موقع مستخرج من التقرير`,
        size: 24
      };
      setSymbols((prev) => [...prev, newSym]);
    });
  };

  const handleAddSymbol = (sym: MapSymbol) => {
    setSymbols((prev) => [...prev, sym]);
  };

  const handleClearSymbols = () => {
    setSymbols([]);
  };

  const handleResolveAlert = (id: string) => {
    setProactiveAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div id="sou-system-root-wrapper" className="min-h-screen bg-[#0c0f12] text-[#e2e8f0] flex flex-col selection:bg-[#ffa726] selection:text-[#0c0f12]">
      
      {/* Top Universal Access Classification Banner */}
      <div id="sou-top-opsec-banner" className="bg-[#1c0d0f] border-b border-rose-900/60 py-1.5 px-4 text-center text-[11px] font-bold text-rose-300 flex justify-between items-center relative z-20">
        <span className="hidden md:inline">🚨 وثيقة عمليات عسكرية - للاحتفاظ الداخلي المغلق</span>
        <span>سري للغاية وعاجل (CLASSIFIED - TOP SECRET) // بروتوكول وحدة الطوارئ الأولى</span>
        <span className="font-mono">{systemTime}</span>
      </div>

      {/* Mobile Navigation Header with Auto-detected Screen Size indicators */}
      <div id="sou-mobile-header" className="lg:hidden bg-[#0f1318] border-b border-[#232d38] px-4 py-3 flex justify-between items-center z-30 shadow-md">
        <div className="flex items-center gap-2">
          <span className="text-xl">⏣</span>
          <div>
            <h1 className="text-xs font-bold text-[#f8fafc]">نظام الاستخبارات والمقدرات</h1>
            <div className="flex gap-1.5 items-center mt-0.5">
              <span className="text-[9px] bg-[#ffa726]/12 text-[#ffa726] px-1.5 py-0.2 rounded font-bold">
                {deviceCategory}
              </span>
              <span className="text-[8.5px] text-[#64748b] font-mono">
                {screenWidth}x{screenHeight}
              </span>
            </div>
          </div>
        </div>
        
        <button 
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="bg-[#1e293b] hover:bg-[#334155] border border-[#334155] text-slate-300 px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5"
        >
          <span>{isMobileMenuOpen ? "✕" : "☰"}</span>
          <span>{isMobileMenuOpen ? "إغلاق القائمة" : "القائمة"}</span>
        </button>
      </div>

      {/* Backdrop overlay for mobile menu layout */}
      {isMobileMenuOpen && (
        <div 
          id="sou-sidebar-backdrop"
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col lg:flex-row relative">
        
        {/* Responsive Side / Absolute Overlay Navigation Panel */}
        <aside 
          id="sou-system-sidebar" 
          className={`bg-[#0f1318] border-l border-[#232d38] w-72 shrink-0 p-4 flex flex-col justify-between space-y-4 lg:right-auto lg:sticky lg:top-0 lg:h-[calc(100vh-29px)] lg:flex z-40 transition-all duration-300 ease-in-out shadow-2xl lg:shadow-none
            fixed inset-y-0
            ${isMobileMenuOpen ? "right-0" : "-right-72 lg:right-0"}
          `}
        >
          <div className="space-y-6">
            
            {/* Base System Brand and Header */}
            <div className="flex items-center gap-3 border-b border-[#232d38] pb-4">
              <span className="text-3xl bg-[#1e293b] p-2.5 rounded border border-[#334155]">⏣</span>
              <div>
                <h2 className="text-sm font-bold tracking-tight text-[#f8fafc]">نظام الاستخبارات والمقدّرَات</h2>
                <div className="flex flex-col gap-1 mt-0.5">
                  <span className="text-[10px] bg-[#ffa726]/15 text-[#ffa726] font-mono px-1.5 py-0.2 rounded font-bold w-fit">
                    SOU / ICON v2.4
                  </span>
                  <span className="text-[8px] text-[#64748b] font-mono">
                    {deviceCategory} الأبعاد: {screenWidth}px
                  </span>
                </div>
              </div>
            </div>

            {/* Nav Links */}
            <nav className="space-y-1.5">
              <button
                onClick={() => {
                  setActiveTab("dashboard");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "dashboard"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>📊</span> لوحة القيادة والسيطرة
                </span>
                {proactiveAlerts.length > 0 && (
                  <span className="bg-[#ea580c] text-white text-[9px] font-mono font-bold px-1.5 rounded-full">
                    {proactiveAlerts.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setActiveTab("reports");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "reports"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>📄</span> تقدير المواقف والتقارير
                </span>
                <span className="bg-[#1e293b] text-[#64748b] text-[10px] font-mono px-1 rounded">
                  {reports.length} تقارير
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("maps");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "maps"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>🗺️</span> الخرائط والتحليل الكنتوري
                </span>
                <span className="bg-blue-500/10 text-[#38bdf8] text-[9.5px] font-mono font-bold px-1 rounded">
                  {symbols.length} إسقاطات
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("diagrams");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "diagrams"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>🧬</span> المخططات وشبكات السيطرة
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("pdf");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "pdf"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>📂</span> أرشيف ومستخرج الوثائق
                </span>
                <span className="bg-black text-[#22c55e] text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                  {pdfProcessedCount} / 15
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("icon");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "icon"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>⏣</span> وعي محرك الذكاء إيكون
                </span>
                <span className="bg-amber-500/10 text-[#ffaa00] text-[9.5px] font-bold px-1 rounded">
                  نشط
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("sdk");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "sdk"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>🧬</span> المكتبة البرمجية المشفرة (100)
                </span>
                <span className="bg-[#22c55e]/10 text-[#22c55e] text-[9px] font-bold px-1 rounded">
                  ١٠٠ ملف
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab("settings");
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-2.5 px-3 rounded text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === "settings"
                    ? "bg-[#1e293b] text-[#ffa726] border border-[#ffb74d]/30"
                    : "text-[#94a3b8] hover:bg-[#141a21] hover:text-[#e2e8f0]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>⚙️</span> الإعدادات والأمان العسكري
                </span>
              </button>
            </nav>
          </div>

          {/* Secure credentials and Base summary */}
          <div className="pt-4 border-t border-[#232d38] space-y-2 mt-auto text-[11px] text-[#64748b]">
            <div className="flex justify-between items-center">
              <span>قناة الاتصال:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block"></span> مشفرة
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span>المستخدم:</span>
              <span className="text-slate-300 font-semibold truncate max-w-[120px]" title="طاهر اليافعي">طاهر اليافعي</span>
            </div>
            <p className="text-[9.5px] leading-relaxed text-center text-slate-500 pt-2">
              وزارة الدفاع، القوات المسلحة اليمنية © 2026.
            </p>
          </div>
        </aside>

        {/* Major Working View Content Panel */}
        <main id="sou-main-stage-content" className="flex-1 p-6 overflow-y-auto max-w-full">
          {activeTab === "dashboard" && (
            <Dashboard
              reportsCount={reports.length}
              symbolsCount={symbols.length}
              pdfProcessedCount={pdfProcessedCount}
              activeInferences={activeInferences}
              proactiveAlerts={proactiveAlerts}
              onNavigate={setActiveTab}
              onResolveAlert={handleResolveAlert}
              screenWidth={screenWidth}
              screenHeight={screenHeight}
              deviceCategory={deviceCategory}
            />
          )}

          {activeTab === "reports" && (
            <ReportEditor
              reports={reports}
              onSaveReport={handleSaveReport}
              onPlotCoordinates={handlePlotCoordinates}
            />
          )}

          {activeTab === "maps" && (
            <MilitaryMap
              symbols={symbols}
              onAddSymbol={handleAddSymbol}
              onClearSymbols={handleClearSymbols}
            />
          )}

          {activeTab === "diagrams" && <DiagramBuilder />}

          {activeTab === "pdf" && <PdfAnalyzer />}

          {activeTab === "icon" && <IconNexus activeInferences={activeInferences} />}

          {activeTab === "sdk" && <SdkExplorer />}

          {activeTab === "settings" && <SecuritySettings />}
        </main>

      </div>
    </div>
  );
}
