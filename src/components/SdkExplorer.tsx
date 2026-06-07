/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { SOU_MODULES_REGISTRY, SDKModule } from "../sdk/registry";

export default function SdkExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [activeModuleId, setActiveModuleId] = useState<string>("M001");
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "نظام محاكاة الطرفية البرمجية SOU-100 نشط وجاهز لاستقبال مسارات التشغيل المكاملة...",
    "انقر على زر 'تشغيل واختبار فوري عبر الخادم التكتيكي' بالجانب الأيمن لفحص المعالجة."
  ]);
  const [consoleOutput, setConsoleOutput] = useState<any>(null);
  const [customInputs, setCustomInputs] = useState<string>("{\n  \"prior\": 0.55,\n  \"trigger\": 0.90,\n  \"marginal\": 0.50\n}");

  const categories = [
    { key: "ALL", label: "📂 جميع الملفات المئة (100)", emoji: "📁" },
    { key: "الجيومكانية والخرائط المتقدمة", label: "🗺️ الجغرافيا والكنتور", emoji: "🗺️" },
    { key: "التشفير والأمان العسكري", label: "🔑 أمن وقفل المعلومات", emoji: "🔑" },
    { key: "معالجة النصوص والتحليل الاستخباراتي", label: "📝 معالجة ونحو النصوص", emoji: "📝" },
    { key: "الذكاء الاصطناعي والاستدلال المعرفي", label: "⏣ الاستدلال والظنون", emoji: "⏣" },
    { key: "الإسناد والدعم اللوجستي", label: "🚚 الدعم والإمداد البري", emoji: "🚚" },
    { key: "الدفاع الجوي والمسيرات", label: "🛰️ المسيرات ومكافحة التشويش", emoji: "🛰️" },
    { key: "الرصد والاستطلاع الحدودي", label: "👁️ الرادارات والحساسات", emoji: "👁️" },
    { key: "الإدارة العسكرية وشؤون الأمان", label: "⚙️ الإدارة والولوج الصامتين", emoji: "⚙️" },
  ];

  // Filtering modules
  const filteredModules = SOU_MODULES_REGISTRY.filter((mod) => {
    const matchesSearch =
      mod.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.titleAr.includes(searchQuery) ||
      mod.descriptionAr.includes(searchQuery) ||
      mod.path.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedCategory === "ALL") return matchesSearch;
    return mod.categoryAr === selectedCategory && matchesSearch;
  });

  const activeModule = SOU_MODULES_REGISTRY.find((m) => m.id === activeModuleId) || SOU_MODULES_REGISTRY[0];

  const handleRunSimulation = () => {
    try {
      let parsedInputs = {};
      if (customInputs.trim() !== "") {
        parsedInputs = JSON.parse(customInputs);
      }
      
      const result = activeModule.executeSim(parsedInputs);
      setConsoleLogs(result.logs);
      setConsoleOutput(result.output);
    } catch (e) {
      setConsoleLogs([
        `⚠️ فشل التحليل البرمجي لوثيقة المدخلات:`,
        `${(e as Error).message}`,
        "يرجى التأكد من كتابة تركيبة JSON المعيارية بشكل صحيح واختبر مجدداً."
      ]);
      setConsoleOutput({ error: "PARSING_FAILED" });
    }
  };

  return (
    <div id="sou-sdk-explorer-screen" className="space-y-6">
      
      {/* Upper Status Banner */}
      <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
        <span className="text-xs bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30 px-2.5 py-0.5 rounded font-mono font-bold">
          📦 حزمة SOU-100 البرمجية المعتمدة
        </span>
        <h1 className="text-xl font-bold text-[#f8fafc] mt-2">
          مستكشف ومحلل حزمة الأنظمة والملفات البرمجية (100 ملف تطوير نشط)
        </h1>
        <p className="text-xs text-[#94a3b8] mt-1 leading-relaxed">
          تم تصميم ومكاملة 100 ملف برمجي (TypeScript/JS) متخصص لتطوير وتأمين نظام قيادة وتحليل العمليات الخاصة بالمنطقة الإقليمية. 
          تتضمن الحزمة خوارزميات رصد جيومكانية، تشفير دوري عسكري، محركات معالجة ونحو النصوص العربية، توقعات بايزية للفرضيات، وأمن الولوج الصامت وسرعة الاستجابة الميدانية.
        </p>
      </div>

      {/* Grid of control tools & viewports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Module File Tree Selector */}
        <div className="lg:col-span-1 bg-[#141a21] border border-[#232d38] p-4 rounded-md flex flex-col h-[650px]">
          
          <div className="space-y-3 pb-3 border-b border-[#232d38] mb-3">
            <span className="text-xs text-[#94a3b8] font-bold">🔍 ابحث في الـ 100 ملف البرمجي الحاكم:</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث برقم الملف، العنوان، مسار المجلد..."
              className="w-full bg-[#0a0f14] border border-[#232d38] text-xs text-[#e2e8f0] p-2 rounded focus:outline-none focus:border-[#ffa726] font-bold"
            />
          </div>

          {/* Categories Selector */}
          <div className="space-y-1 overflow-x-auto whitespace-nowrap pb-2 border-b border-[#232d38] mb-3 no-scrollbar shrink-0">
            <span className="block text-[10px] text-[#64748b] font-bold mb-1">تصفية حسب الأقسام العسكرية:</span>
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`text-[10px] px-2 py-1 rounded font-bold transition-all ${
                    selectedCategory === cat.key
                      ? "bg-[#ffa726] text-[#0a0f14]"
                      : "bg-[#0c0f12] border border-[#232d38] text-[#94a3b8] hover:border-[#ffa726]/40"
                  }`}
                >
                  {cat.emoji} {cat.key === "ALL" ? "الكل" : cat.key.substring(0, 15)}
                </button>
              ))}
            </div>
          </div>

          {/* List of files */}
          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 text-right scrollbar-thin">
            <div className="flex justify-between items-center text-[10px] text-[#64748b] font-bold px-1.5 pb-1">
              <span>اسم ووظيفة الملف</span>
              <span>رمز النظام</span>
            </div>
            {filteredModules.length === 0 ? (
              <div className="text-center py-12 text-[#64748b] text-xs">
                ⚠️ لم يتم العثور على ملفات مطابقة للبحث الحالي.
              </div>
            ) : (
              filteredModules.map((mod) => (
                <div
                  key={mod.id}
                  onClick={() => {
                    setActiveModuleId(mod.id);
                    // Autofill custom inputs to make simulation testing extremely natural
                    if (mod.id === "M001") {
                      setCustomInputs("{\n  \"pt1\": { \"lat\": 15.308, \"lng\": 44.204 },\n  \"pt2\": { \"lat\": 15.459, \"lng\": 45.321 }\n}");
                    } else if (mod.id === "M011") {
                      setCustomInputs("{\n  \"text\": \"تأمين منصات الإطلاق الشرقية لحماية مأرب\",\n  \"key\": \"SOU_ROT_2026\"\n}");
                    } else if (mod.id === "M031") {
                      setCustomInputs("{\n  \"prior\": 0.40,\n  \"trigger\": 0.85,\n  \"marginal\": 0.45\n}");
                    } else if (mod.id === "M021") {
                      setCustomInputs("{\n  \"word\": \"المراقبين الميدانيين\"\n}");
                    } else {
                      setCustomInputs("{\n  \"safetyOverride\": false,\n  \"simulatedGridSize\": 10\n}");
                    }
                  }}
                  className={`p-2 rounded border cursor-pointer transition-all flex justify-between items-center ${
                    activeModuleId === mod.id
                      ? "bg-[#1e293b] border-[#ffa726] text-[#ffa726]"
                      : "bg-[#0c0f12] border-[#232d38] text-slate-300 hover:bg-[#1a2333]/30"
                  }`}
                >
                  <div className="text-right overflow-hidden">
                    <p className="text-xs font-bold truncate max-w-[180px]">{mod.titleAr}</p>
                    <p className="text-[9px] font-mono text-[#64748b] truncate max-w-[200px]" dir="ltr">
                      {mod.path.split("/").pop()}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] font-bold bg-[#1e293b] px-1.5 py-0.5 rounded text-[#cbd5e1]">
                    {mod.id}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-[#232d38] text-center text-[10px] text-[#64748b] font-bold mt-auto">
            جاري فحص حالة الأرشيف الكودي: <span className="text-[#22c55e]">١٠٠/١٠٠ ملف نشط ومؤمّن ✓</span>
          </div>

        </div>

        {/* Right columns: Active Module Inspector and Terminal (2 Columns) */}
        <div className="lg:col-span-2 bg-[#141a21] border border-[#232d38] p-5 rounded-md flex flex-col h-[650px] overflow-hidden">
          
          {/* File Header */}
          <div className="flex justify-between items-start pb-3 border-b border-[#232d38] mb-4 shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.2 rounded">
                  {activeModule.categoryAr}
                </span>
                <span className="text-[10px] font-bold bg-[#1e293b] text-blue-300 px-1.5 py-0.2 rounded font-mono">
                  {activeModule.id}
                </span>
              </div>
              <h2 className="text-md font-bold text-[#f8fafc] mt-1">{activeModule.titleAr}</h2>
              <p className="text-[10px] text-[#94a3b8] font-mono mt-0.5" dir="ltr">{activeModule.path}</p>
            </div>

            <div className="text-left shrink-0">
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 px-2 py-0.5 rounded">
                🟢 ملف خاضع للتدقيق والموافقة
              </span>
              <p className="text-[9px] text-[#64748b] mt-1">التصنيف: TOP SECRET</p>
            </div>
          </div>

          {/* Tab Content Section (Scrollable) */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
            
            {/* File Description */}
            <div className="bg-[#0c0f12] p-3 border border-[#232d38] rounded text-xs leading-relaxed space-y-1">
              <span className="font-bold text-[#ffa726]">📋 وصف وغرض الموديول اللغوي والتكتيكي:</span>
              <p className="text-[#cbd5e1]">{activeModule.descriptionAr}</p>
            </div>

            {/* Code Snippet Box */}
            <div className="space-y-1">
              <span className="block text-[11px] text-[#94a3b8] font-bold">📄 مقتطف كود المرجعية الحاكم (TypeScript):</span>
              <div className="bg-[#0c0f12] border border-[#232d38] rounded-md overflow-hidden relative">
                <div className="bg-[#141a21] px-4 py-1.5 border-b border-[#232d38] flex justify-between items-center text-[9px] text-slate-500 font-mono">
                  <span>{activeModule.path.split("/").pop()}</span>
                  <span>UTF-8 | TS</span>
                </div>
                <pre className="p-4 overflow-x-auto text-[10px] font-mono text-[#cbd5e1] text-right" dir="ltr">
                  <code>{activeModule.codeSnippet}</code>
                </pre>
              </div>
            </div>

            {/* Terminal Input & Test Zone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Inputs configurator */}
              <div className="space-y-1">
                <span className="block text-[11px] text-[#94a3b8] font-bold">⌨️ تخصيص متغيرات المدخلات (JSON):</span>
                <textarea
                  value={customInputs}
                  onChange={(e) => setCustomInputs(e.target.value)}
                  rows={4}
                  className="w-full bg-[#0a0f14] border border-[#232d38] text-xs font-mono text-[#22c55e] p-2 rounded focus:outline-none focus:border-[#ffa726] text-left"
                  dir="ltr"
                />
              </div>

              {/* Simulation Activator */}
              <div className="flex flex-col justify-end">
                <button
                  onClick={handleRunSimulation}
                  className="w-full bg-[#ffa726] hover:bg-[#e09600] text-[#0c0f12] font-bold text-xs py-3 px-4 rounded transition-all cursor-pointer shadow-md mb-2 flex items-center justify-center gap-1.5"
                >
                  ⚡ تشغيل واختبار فوري عبر الخادم التكتيكي
                </button>
                <div className="p-2 border border-[#3c2a1c] bg-[#1a140f] rounded text-[9.5px] leading-snug text-amber-500">
                  ⚠️ <strong>تنبيه OPSEC:</strong> عمليات المحاكاة البرمجية تجري تحت رصيد فحص محلي مغلق بالمتصفح لضمان عدم تسريب صيغ المفاتيح عبر الشبكات اللاسلكية الاستخبارية.
                </div>
              </div>

            </div>

            {/* Simulated Live Terminal View */}
            <div className="space-y-1">
              <span className="block text-[11px] text-[#94a3b8] font-bold">💻 مخرجات المعالجة الفورية وطرفية الخادم للـ SDK:</span>
              <div className="bg-[#05070a] border border-[#232d38] rounded-md p-3 font-mono text-[10px] leading-relaxed space-y-2 text-left" dir="ltr">
                
                {/* Simulated build system telemetry */}
                <div className="space-y-0.5 text-zinc-500 text-[9px] border-b border-[#232d38]/40 pb-1.5">
                  <p>&gt; RUNTIME: SOU_VM_NODE_v1.0.4</p>
                  <p>&gt; CONSOLE_PORT: IN_BROWSER_SANDBOX</p>
                  <p>&gt; OPSEC_SIGNATURE: VERIFIED_LOCK_GREEN</p>
                </div>

                {/* Simulated Logs Output */}
                <div className="space-y-1 text-amber-400">
                  {consoleLogs.map((log, i) => (
                    <p key={i}>[LOG] {log}</p>
                  ))}
                </div>

                {/* Simulated JSON values Output */}
                {consoleOutput && (
                  <div className="mt-3 bg-black/40 p-2 rounded border border-[#232d38]/30 max-h-[140px] overflow-y-auto">
                    <p className="text-[#22c55e] font-bold mb-1">// مخرجات JSON المحصوبة:</p>
                    <pre className="text-cyan-400 text-[9.5px] whitespace-pre-wrap">
                      {JSON.stringify(consoleOutput, null, 2)}
                    </pre>
                  </div>
                )}

              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
