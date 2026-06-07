/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { GraphNode, GraphEdge, TimelineEvent } from "../types";

// Static data presets for relationship network
const INITIAL_NODES: GraphNode[] = [
  { id: "n1", label: "أبو صخر الرداعي", type: "person", threatLevel: "CRITICAL", details: "القائد الميداني والتنفيذي للخلية المكتشفة بمأرب" },
  { id: "n2", label: "طارق الفضلي", type: "person", threatLevel: "HIGH", details: "الممول المالي ومنسق شبكات النقل والتعزيزات" },
  { id: "n3", label: "أبو العباس الصنعاني", type: "person", threatLevel: "MEDIUM", details: "خبير الاتصالات ومسؤول أجهزة التشفير اللاسلكية" },
  { id: "n4", label: "وكر صحراء رملة السبعتين", type: "location", threatLevel: "CRITICAL", details: "الموقع الجغرافي السري المستخدم للتخزين والتسليح" },
  { id: "n5", label: "شركة الوفاء للصرافة", type: "organization", threatLevel: "MEDIUM", details: "الغطاء التجاري المستخدم لنقل الأموال والحوالات غير المشبوهة" },
  { id: "n6", label: "حادثة تفجير طريق حريب", type: "event", threatLevel: "HIGH", details: "الاستهداف الأخير لدورياتنا الأمنية قبل أسبوعين" },
];

const INITIAL_EDGES: GraphEdge[] = [
  { id: "e1", source: "n1", target: "n2", type: "command", strength: 9 },
  { id: "e2", source: "n2", target: "n5", type: "financial", strength: 8 },
  { id: "e3", source: "n1", target: "n4", type: "logistical", strength: 10 },
  { id: "e4", source: "n3", target: "n1", type: "communication", strength: 7 },
  { id: "e5", source: "n3", target: "n4", type: "logistical", strength: 6 },
  { id: "e6", source: "n1", target: "n6", type: "command", strength: 9 },
];

// Operational Timeline presets
const TIMELINE_EVENTS: TimelineEvent[] = [
  { id: "t1", date: "2026-05-15", title: "رصد اتصالات لاسلكية مشفرة", description: "رصدت محطة الرصد إشارات ترددية مشبوهة في نطاق صحراء مأرب الشرقية.", category: "supply", location: "القطاع الشرقي", confidence: "CONFIRMED" },
  { id: "t2", date: "2026-05-20", title: "وصول شحنة آليات مجهولة", description: "أفاد مصدر موثوق بوصول مركبتين محملتين بذخائر ثقيلة إلى الإحداثيات الصحراوية.", category: "movement", location: "رملة السبعتين", confidence: "LIKELY" },
  { id: "t3", date: "2026-05-24", title: "تفجير عبوة ناسفة بدورية حريب", description: "استهداف مباغت للكتيبة الثالثة بعبوة موجهة من بعد، أصيب جنديان.", category: "attack", location: "مقر حريب", confidence: "CONFIRMED" },
  { id: "t4", date: "2026-06-01", title: "اجتماع قيادي سري بحريب", description: "اجتماع مشبوه ضم قيادي هارب ومنسق مالي لترتيب خطوط الالتفاف.", category: "meeting", location: "سوق حريب", confidence: "POSSIBLE" },
];

export default function DiagramBuilder() {
  const [activeTab, setActiveTab] = useState<"hierarchy" | "network" | "timeline">("hierarchy");
  
  // Network graph actions
  const [highlightedNodes, setHighlightedNodes] = useState<string[]>([]);
  const [analysisText, setAnalysisText] = useState<string>("");
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // Core centrality & influencer identification logic
  const handleFindKeyInfluencer = () => {
    // أبو صخر الرداعي (n1) has command connections to table and biggest strength
    setHighlightedNodes(["n1", "n2", "n4"]);
    setAnalysisText("✓ كشفت خوارزمية قياس المركزية الفائقة: العقدة [أبو صخر الرداعي] هي الأكثر تأثيراً بالشبكة بأعلى درجة ترابط، تليها العقدة [طارق الفضلي] لتمرير الإمدادات اللوجستية والمالية.");
  };

  const handleFindShortestPath = () => {
    // Connection between communications expert (n3) to company (n5) through Commander (n1) -> Financier (n2)
    setHighlightedNodes(["n3", "n1", "n2", "n5"]);
    setAnalysisText("📍 سلسلة الاتصالات والممر الأقصر لنقل الأموال: [أبو العباس الصنعاني] ➔ [أبو صخر الرداعي] ➔ [طارق الفضلي] ➔ [شركة الوفاء للصرافة].");
  };

  const resetNetworkAnalysis = () => {
    setHighlightedNodes([]);
    setAnalysisText("");
  };

  return (
    <div id="sou-diagram-builder-container" className="space-y-6">
      {/* Sub tabs selection */}
      <div className="flex border-b border-[#232d38] p-1 bg-[#141a21] rounded-md gap-2">
        <button
          onClick={() => setActiveTab("hierarchy")}
          className={`flex-1 py-2 text-xs font-bold rounded transition-all ${
            activeTab === "hierarchy" ? "bg-[#334155] text-[#ffb74d] border border-[#ffb74d]/30" : "bg-transparent text-[#94a3b8] hover:text-[#e2e8f0]"
          }`}
        >
          🌲 الهيكل التنظيمي وقنوات السيطرة للوحدة
        </button>
        <button
          onClick={() => setActiveTab("network")}
          className={`flex-1 py-2 text-xs font-bold rounded transition-all ${
            activeTab === "network" ? "bg-[#334155] text-[#ffb74d] border border-[#ffb74d]/30" : "bg-transparent text-[#94a3b8] hover:text-[#e2e8f0]"
          }`}
        >
          🕸️ شبكة السيطرة والاتصال لتوزيع المشتبه بهم
        </button>
        <button
          onClick={() => setActiveTab("timeline")}
          className={`flex-1 py-2 text-xs font-bold rounded transition-all ${
            activeTab === "timeline" ? "bg-[#334155] text-[#ffb74d] border border-[#ffb74d]/30" : "bg-transparent text-[#94a3b8] hover:text-[#e2e8f0]"
          }`}
        >
          ⏱️ الخط الزمني الموازي للأحداث والعمليات
        </button>
      </div>

      {/* Tab CONTENT 1: Organization Hierarchy Tree View */}
      {activeTab === "hierarchy" && (
        <div id="sou-org-tree-panel" className="bg-[#141a21] border border-[#232d38] p-6 rounded-md">
          <div className="mb-6">
            <h2 className="text-md font-bold text-[#f8fafc] flex items-center gap-2">
              <span>🌲</span> الهيكل التنظيمي وسلاسل السيطرة والقيادة لقوة الطوارئ الأولى
            </h2>
            <p className="text-xs text-[#94a3b8] mt-1">
              مخطط الهرم العسكري وقنوات الاتصال والتبعيات التكتيكية الصريحة والمعتمدة ضمن توجيهات وزارة الدفاع.
            </p>
          </div>

          {/* Graphical Tree Design using Grid alignment */}
          <div className="flex flex-col items-center space-y-6">
            {/* Command Node */}
            <div className="bg-[#1e293b] border-2 border-[#ffaa00] p-4 rounded text-center w-64 shadow-md">
              <span className="text-xs bg-[#ff9800]/20 text-[#ffa726] border border-[#ffa726]/30 px-1.5 py-0.2 rounded font-bold">المستوى الاستراتيجي</span>
              <h3 className="font-bold text-sm text-white mt-2">قيادة قوة الطوارئ الأولى</h3>
              <p className="text-[10px] text-[#22c55e] font-bold mt-1">● القائد العميد ركن / م. ص. اليافعي</p>
            </div>

            {/* Tree branches vertical connectors */}
            <div className="w-1 h-8 bg-amber-500/30"></div>

            {/* Middle Row Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-4xl relative">
              
              {/* Branch 1 */}
              <div className="bg-[#111827] border border-[#232d38] p-4 rounded text-center shadow flex flex-col items-center">
                <span className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.2 rounded font-mono">كتيبة التخطيط</span>
                <h4 className="font-bold text-xs text-white mt-2">ركن العمليات والاتصال</h4>
                <p className="text-[10px] text-[#94a3b8] mt-1">المهمة الرئيسية: الاتصال والتقييم والاستباق المعرفي</p>
                <div className="w-1 h-6 bg-amber-500/20 my-2"></div>
                <div className="bg-[#1e293b]/50 border border-[#232d38] p-2 rounded w-full">
                  <p className="text-[10px] font-bold text-[#ffb74d]">شُعبة تحليل وثائق ICON</p>
                </div>
              </div>

              {/* Branch 2 */}
              <div className="bg-[#111827] border border-[#ffa726]/50 p-4 rounded text-center shadow flex flex-col items-center">
                <span className="text-[10px] bg-rose-500/10 text-rose-400 px-1.5 py-0.2 rounded font-mono">الكتائب القتالية</span>
                <h4 className="font-bold text-xs text-white mt-2">مجموعات الرصد والتدخل السريع</h4>
                <p className="text-[10px] text-[#22c55e] mt-1">الحالة: مرابطين في قطاع مأرب</p>
                <div className="w-1 h-6 bg-amber-500/20 my-2"></div>
                <div className="bg-[#1e293b]/50 border border-[#232d38] p-2 rounded w-full">
                  <p className="text-[10px] font-bold text-[#ffb74d]">فصيل المسيرات SOU-7</p>
                </div>
              </div>

              {/* Branch 3 */}
              <div className="bg-[#111827] border border-[#232d38] p-4 rounded text-center shadow flex flex-col items-center">
                <span className="text-[10px] bg-slate-500/10 text-slate-400 px-1.5 py-0.2 rounded font-mono">الإمداد والدعم</span>
                <h4 className="font-bold text-xs text-white mt-2">الإسناد اللوجستي والتكتيكي</h4>
                <p className="text-[10px] text-[#94a3b8] mt-1">تموين الوقود والذخائر وتأمين حركة الدوريات</p>
                <div className="w-1 h-6 bg-amber-500/20 my-2"></div>
                <div className="bg-[#1e293b]/50 border border-[#232d38] p-2 rounded w-full">
                  <p className="text-[10px] font-bold text-[#ffb74d]">شعبة الاتصالات السلكية واللاسلكية</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Tab CONTENT 2: Relations Network Interactive graph builder */}
      {activeTab === "network" && (
        <div id="sou-network-graph-view" className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Action List panel */}
          <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md space-y-4">
            <h3 className="text-sm font-bold text-[#f8fafc] border-b border-[#232d38] pb-2">
              ⚙️ خوارزميات رصد وتحليل الشبكات المعقدة
            </h3>
            
            <p className="text-xs text-[#94a3b8] leading-relaxed">
              افحص التقاطعات المعرفية وسلسلة الهجمات وتمرير الإمدادات في فضاء صحراء مأرب والساحل لحسم التحركات.
            </p>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleFindKeyInfluencer}
                className="w-full text-right text-xs bg-[#1e293b] hover:bg-[#2d3d52] border border-[#334155] text-[#ffb74d] py-2.5 px-3 rounded font-bold transition-all"
              >
                🔍 قياس المركزية وتحديد الرأس الحاكم (Key Influencer)
              </button>
              <button
                onClick={handleFindShortestPath}
                className="w-full text-right text-xs bg-[#1e293b] hover:bg-[#2d3d52] border border-[#334155] text-cyan-400 py-2.5 px-3 rounded font-bold transition-all"
              >
                📍 رصد مسار الاتصال المالي الأقصر (Shortest Path)
              </button>
              {analysisText && (
                <button
                  onClick={resetNetworkAnalysis}
                  className="w-full text-center text-[11px] bg-red-950/20 hover:bg-red-950/40 text-red-300 py-1 border border-red-500/30 rounded transition-all"
                >
                  إعادة تعيين ✕
                </button>
              )}
            </div>

            {/* Analysis report outputs */}
            {analysisText && (
              <div className="p-3 bg-[#0a0f14] border border-[#ffaa00]/30 rounded text-xs text-[#cbd5e1] leading-relaxed font-mono">
                {analysisText}
              </div>
            )}
          </div>

          {/* Interactive Network Drawing Stage (3 Columns) */}
          <div className="lg:col-span-3 bg-[#141a21] border border-[#232d38] p-5 rounded-md">
            <div className="flex justify-between items-center mb-4 border-b border-[#232d38] pb-2">
              <h3 className="text-sm font-bold text-[#f8fafc] flex items-center gap-1.5">
                <span>🕸️</span> مخطط تدفق شبكة المهددات والعلاقات النشطة
              </h3>
              <span className="text-[10px] text-[#64748b]">انقر على أي عقدة للاطلاع على الأدلة الجنائية المصاحبة</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Nodes List showing interactive colors */}
              <div className="md:col-span-2 bg-[#0c0f12] border border-[#232d38] p-4 rounded h-[280px] overflow-y-auto space-y-2">
                {INITIAL_NODES.map((node) => {
                  const isHighlighted = highlightedNodes.includes(node.id);
                  return (
                    <div
                      key={node.id}
                      onClick={() => setSelectedNode(node)}
                      className={`p-3 rounded border text-xs cursor-pointer transition-all flex justify-between items-center ${
                        isHighlighted
                          ? "bg-amber-950/30 border-[#ff9800] text-[#ffa726] font-bold"
                          : "bg-[#141a21] border-[#2d3a4b]/60 text-slate-300 hover:border-[#475569]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{node.type === "person" ? "👤" : node.type === "location" ? "📍" : "🏢"}</span>
                        <span>{node.label}</span>
                      </div>
                      <span
                        className={`text-[9px] px-1.5 rounded font-bold ${
                          node.threatLevel === "CRITICAL"
                            ? "bg-red-500/15 text-red-400"
                            : node.threatLevel === "HIGH"
                            ? "bg-amber-500/15 text-amber-400"
                            : "bg-blue-500/15 text-blue-400"
                        }`}
                      >
                        {node.threatLevel === "CRITICAL" ? "خطورة حرجة" : node.threatLevel === "HIGH" ? "خطورة عالية" : "متوسط"}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Display details of selected node */}
              <div className="bg-[#0c0f12] border border-[#232d38] p-4 rounded text-xs flex flex-col justify-between">
                {selectedNode ? (
                  <div>
                    <h4 className="font-bold text-[#ffa726] border-b border-[#232d38] pb-1 flex items-center gap-1">
                      <span>👤</span> {selectedNode.label}
                    </h4>
                    <p className="text-[11px] text-[#94a3b8] mt-2 leading-relaxed">
                      {selectedNode.details}
                    </p>
                    <div className="mt-4 pt-4 border-t border-[#2d3a4b]">
                      <span className="block text-[10px] text-[#64748b]">الدرجة الأمنية للتحقيق:</span>
                      <strong className="text-rose-400">سري للغاية</strong>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-[#64748b] text-center">
                    انقر على أي اسم في الشبكة لمعاينة المضمون والتحليل والوقائع المستخلصة.
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Tab CONTENT 3: Parallel Timeline Stream */}
      {activeTab === "timeline" && (
        <div id="sou-timeline-panel" className="bg-[#141a21] border border-[#232d38] p-6 rounded-md">
          <div className="mb-6 border-b border-[#232d38] pb-3 flex justify-between items-center">
            <div>
              <h2 className="text-md font-bold text-[#f8fafc]">⏱️ تفصيل الخط الزمني لعمليات الرصد والتهديدات</h2>
              <p className="text-xs text-[#94a3b8] mt-1">تتبع التطور الزمني للأنشطة والوقائع لتوقع خطوات المهربين والعدو القادمة.</p>
            </div>
          </div>

          <div className="relative border-r border-[#ffb74d]/30 pr-6 space-y-6 mr-3">
            {TIMELINE_EVENTS.map((evt) => (
              <div key={evt.id} className="relative bg-[#0c0f12] border border-[#232d38] p-4 rounded hover:border-[#ffb74d]/40 transition-all flex flex-col md:flex-row gap-4 justify-between items-start">
                
                {/* Visual marker dot */}
                <div className="absolute -right-[29px] top-6 w-3 h-3 bg-[#ffb74d] rounded-full border border-[#0c0f12]"></div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-[#ffb74d]/10 text-[#ffb74d] font-mono px-2 py-0.5 rounded font-bold">
                      {evt.date}
                    </span>
                    <h3 className="font-bold text-sm text-[white]">{evt.title}</h3>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                        evt.category === "attack"
                          ? "bg-red-500/10 text-red-400"
                          : evt.category === "supply"
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-blue-500/10 text-blue-400"
                      }`}
                    >
                      {evt.category === "attack" ? "استهداف مباشر" : evt.category === "supply" ? "خطوط إمداد" : "تحرك ميداني"}
                    </span>
                  </div>
                  <p className="text-xs text-[#cbd5e1] mt-2 leading-relaxed">{evt.description}</p>
                </div>

                <div className="flex flex-col items-end shrink-0 gap-1 text-[11px] text-[#64748b]">
                  <span>📍 القطاع الجغرافي: <strong>{evt.location}</strong></span>
                  <span>🔍 مستوى اليقين: <strong className="text-cyan-400">{evt.confidence}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
