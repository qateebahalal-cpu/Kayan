/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProactiveAlert, ActiveInference } from "../types";

interface DashboardProps {
  reportsCount: number;
  symbolsCount: number;
  pdfProcessedCount: number;
  activeInferences: ActiveInference[];
  proactiveAlerts: ProactiveAlert[];
  onNavigate: (tab: string) => void;
  onResolveAlert: (id: string) => void;
  screenWidth?: number;
  screenHeight?: number;
  deviceCategory?: string;
}

export default function Dashboard({
  reportsCount,
  symbolsCount,
  pdfProcessedCount,
  activeInferences,
  proactiveAlerts,
  onNavigate,
  onResolveAlert,
  screenWidth,
  screenHeight,
  deviceCategory,
}: DashboardProps) {
  // Statistics cards data
  const stats = [
    { label: "التقارير العسكرية المعتمدة", value: reportsCount, sub: "نشطة ضمن دائرة العمليات", icon: "📄", tab: "reports" },
    { label: "المؤشرات والرموز التكتيكية", value: symbolsCount, sub: "مثبتة على الخارطة العملياتية", icon: "◈", tab: "maps" },
    { label: "الوثائق الاستخبارية المعالجة", value: `${pdfProcessedCount} / 15`, sub: "من المخزن التاريخي للوثائق", icon: "◎", tab: "pdf" },
    { label: "مستوى الوعي التنبئي لـ ICON", value: "المستوى الرابع", sub: "الاستدلال المعرفي الإيجابي", icon: "⏣", tab: "icon" },
  ];

  return (
    <div id="sou-dashboard-container" className="space-y-6">
      
      {/* Dynamic Screen Size Auto-Detection & Adaptive Layout banner */}
      <div className="bg-[#11161d] border-r-4 border-[#22c55e] border border-[#232d38] p-3 rounded flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-emerald-400">⚡</span>
          <span className="text-[#94a3b8] font-bold">مستشعر أبعاد الشاشة النشط:</span>
          <span className="text-[#f1f5f9] font-bold">تم التعرف على الجهاز وتجهيز نظام الإطارات الملاءم تلقائياً لمساحة العرض.</span>
        </div>
        <div className="flex gap-2 items-center font-mono text-[10.5px]">
          <span className="bg-[#1e293b] text-[#38bdf8] border border-[#38bdf8]/20 px-2 py-0.5 rounded font-bold">
            {deviceCategory || "📟 محطة رصد"}
          </span>
          <span className="bg-black/40 text-emerald-400 px-2 py-0.5 rounded font-bold">
            📐 {screenWidth || window.innerWidth} × {screenHeight || window.innerHeight} بكسل
          </span>
          <span className="text-[11px] text-[#22c55e] font-bold">● متوافق تلقائياً ✓</span>
        </div>
      </div>

      {/* Top Welcome Title Banner */}
      <div id="sou-banner-card" className="bg-[#141a21] border border-[#232d38] p-6 rounded-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs bg-[#e65100]/20 text-[#ffb74d] border border-[#ff9800]/30 px-2 py-0.5 rounded font-mono font-bold">
              ◉ سري للغاية - للاستخدام الرسمي فقط
            </span>
            <h1 className="text-2xl font-bold mt-2 text-[#e2e8f0]">نظام قيادة العمليات الخاصة والاستخبارات (SOU)</h1>
            <p className="text-sm text-[#94a3b8] mt-1">
              قوة الطوارئ الأولى - وزارة الدفاع، القوات المسلحة اليمنية. نظام الوعي العملياتي والمعرفي الموحد.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onNavigate("reports")}
              className="bg-[#1e293b] hover:bg-[#334155] border border-[#334155] text-xs text-[#e2e8f0] px-4 py-2 rounded-md font-bold transition-all"
            >
              📝 تقرير عملياتي جديد
            </button>
            <button
              onClick={() => onNavigate("maps")}
              className="bg-[#ffaa00] hover:bg-[#e09600] text-xs text-[#0c0f12] px-4 py-2 rounded-md font-bold transition-all"
            >
              ◈ تحديث الخريطة الحية
            </button>
          </div>
        </div>
      </div>

      {/* Primary Statistics Grid */}
      <div id="sou-stats-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            onClick={() => onNavigate(stat.tab)}
            className="bg-[#141a21] border border-[#232d38] p-5 rounded-md hover:border-[#384a5e] cursor-pointer transition-all flex items-center justify-between"
          >
            <div>
              <p className="text-xs text-[#94a3b8] font-medium">{stat.label}</p>
              <p className="text-3xl font-mono font-bold mt-1 text-[#e2e8f0]">{stat.value}</p>
              <p className="text-[11px] text-[#64748b] mt-1">{stat.sub}</p>
            </div>
              <span className="text-3xl p-3 bg-[#1e293b] rounded">{stat.icon}</span>
          </div>
        ))}
      </div>

      {/* Main Row: Alerts & Tasks */}
      <div id="sou-dashboard-main-row" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Urgent Alerts Hub (2 Columns) */}
        <div id="sou-alerts-hub" className="lg:col-span-2 bg-[#141a21] border border-[#232d38] rounded-md p-5 flex flex-col">
          <div className="flex justify-between items-center pb-3 border-b border-[#232d38] mb-4">
            <h2 className="text-md font-bold text-[#f8fafc] flex items-center gap-2">
              <span>⚠️</span> التنبيهات وعمليات الرصد النشطة لـ (ICON)
            </h2>
            <span className="text-xs bg-[#e65100]/20 text-[#ffa726] px-2 py-0.5 rounded font-mono font-bold">
              {proactiveAlerts.filter(a => a.urgency === "CRITICAL" || a.urgency === "HIGH").length} إنذارات حرجة
            </span>
          </div>

          {proactiveAlerts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-[#64748b]">
              <span className="text-4xl mb-2">🟢</span>
              <p className="text-sm font-bold">الوضع هادئ وعمليات الرصد طبيعية</p>
              <p className="text-xs">لم يسجل محرك التنبؤ التكتيكي أي تحركات شاذة أو متناقضة حالياً.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {proactiveAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-md border flex items-start gap-3 justify-between transition-all ${
                    alert.urgency === "CRITICAL"
                      ? "bg-[#2c1316] border-[#ea580c] text-rose-200"
                      : alert.urgency === "HIGH"
                      ? "bg-[#251b14] border-[#d97706] text-amber-100"
                      : "bg-[#111827] border-[#374151] text-slate-300"
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-normal">
                        {alert.urgency === "CRITICAL" ? "🚨" : alert.urgency === "HIGH" ? "⚡" : "⚙️"}
                      </span>
                      <h3 className="font-bold text-sm">{alert.title}</h3>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${
                          alert.urgency === "CRITICAL"
                            ? "bg-red-900/40 text-red-300 border border-red-500/30"
                            : "bg-amber-900/40 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {alert.type === "match" ? "تطابق استخباراتي" : alert.type === "contradiction" ? "تناقض معلومات" : "حركة تكتيكية"}
                      </span>
                    </div>
                    <p className="text-xs mt-1 text-[#cbd5e1] leading-relaxed">{alert.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-[10px] text-[#94a3b8]">
                      <span>⏱️ توقيت الرصد: {alert.timestamp}</span>
                      <span>💡 المصدر: محلل وعي ICON</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onResolveAlert(alert.id)}
                    className="bg-[#1e293b]/60 hover:bg-[#1e293b] border border-[#475569]/30 text-xs text-[#f1f5f9] px-2.5 py-1.5 rounded-md transition-all self-center shrink-0"
                  >
                    حسم المعاملة ✓
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Operational Tasks and Status (1 Column) */}
        <div id="sou-tasks-panel" className="bg-[#141a21] border border-[#232d38] rounded-md p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center pb-3 border-b border-[#232d38] mb-4">
              <h2 className="text-md font-bold text-[#f8fafc] flex items-center gap-2">
                <span>📋</span> المهام والبروتوكولات المطلوبة
              </h2>
            </div>

            <ul className="space-y-3 text-xs text-[#cbd5e1]">
              <li className="flex items-start gap-2 p-2 rounded hover:bg-[#1e293b]/40">
                <span className="text-amber-500">⏳</span>
                <div>
                  <p className="font-bold">استئناف الفحص لتقارير إقليم مأرب</p>
                  <p className="text-[10px] text-[#64748b]">مطلوب مطابقة تحركات السلاح عبر الصحراء وفقاً للملف 04.pdf والملف 09.pdf</p>
                </div>
              </li>
              <li className="flex items-start gap-2 p-2 rounded hover:bg-[#1e293b]/40">
                <span className="text-[#22c55e]">✓</span>
                <div>
                  <p className="font-bold text-[#94a3b8] line-through">مسح نقاط حقول الألغام في الساحل الغربي</p>
                  <p className="text-[10px] text-[#64748b]">تم الإسقاط الجغرافي بنجاح وتأمينه من قبل كتيبة الرصد الإلكترونية</p>
                </div>
              </li>
              <li className="flex items-start gap-2 p-2 rounded hover:bg-[#1e293b]/40">
                <span className="text-amber-500">⏳</span>
                <div>
                  <p className="font-bold">مراجعة التناقض المعرفي رقم (3)</p>
                  <p className="text-[10px] text-[#64748b]">كشف نظام ICON عن تضارب في هوية العميل "م. ص الرداعي" بين الملف 11 والملف 15</p>
                </div>
              </li>
              <li className="flex items-start gap-2 p-2 rounded hover:bg-[#1e293b]/40">
                <span className="text-amber-500">⏳</span>
                <div>
                  <p className="font-bold">استخراج الإيجاز اليومي للقيادة العامة</p>
                  <p className="text-[10px] text-[#64748b]">الموعد النهائي لتصدير ملف التحليل والموجز بحلول الساعة 20:00 بتوقيت صنعاء</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="pt-4 mt-4 border-t border-[#232d38] text-xs space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[#64748b]">حالة التشفير العسكري للأرشيف:</span>
              <span className="font-mono text-[#22c55e] font-bold">AES-256 نشط</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#64748b]">درجة أمان خطوط الربط:</span>
              <span className="text-[#38bdf8] font-bold">مؤمنة بالكامل</span>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Threat Inferences Grid */}
      <div id="sou-inferences-section" className="bg-[#141a21] border border-[#232d38] rounded-md p-5">
        <h2 className="text-md font-bold mb-4 text-[#f8fafc] flex items-center gap-2 border-b border-[#232d38] pb-3">
          <span>⏣</span> الفرضيات العسكرية المستنتجة بواسطة (ICON) لسيناريوهات مهددات الأمن القومي
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeInferences.map((inf) => (
            <div key={inf.id} className="p-4 bg-[#0a0f14] border border-[#232d38] rounded hover:border-[#ff9800]/40 transition-all">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-sm text-[#ea580c]">{inf.title}</h3>
                <span className="bg-[#ff9800]/10 text-[#ffa726] text-xs font-mono px-1.5 py-0.5 rounded font-bold">
                  {inf.probability}% ترجيح
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] mt-2 leading-relaxed">{inf.description}</p>
              <div className="mt-3">
                <p className="text-[10px] font-bold text-[#e2e8f0] mb-1">🔍 الأدلة الداعمة المرصودة:</p>
                <ul className="list-disc list-inside space-y-0.5 text-[10px] text-[#64748b]">
                  {inf.evidence.map((ev, i) => (
                    <li key={i}>{ev}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
