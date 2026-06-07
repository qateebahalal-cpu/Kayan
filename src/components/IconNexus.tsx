/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { ActiveInference } from "../types";

interface IconNexusProps {
  activeInferences: ActiveInference[];
}

export default function IconNexus({ activeInferences }: IconNexusProps) {
  const [activeLevel, setActiveLevel] = useState<number>(4);
  const [learningRate, setLearningRate] = useState<number>(94);
  const [selectedHypothesis, setSelectedHypothesis] = useState<string | null>(null);

  // Consciousness levels details
  const levels = [
    { lvl: 1, title: "Data Consciousness (الوعي بالبيانات)", desc: "سحب وتصنيف مدخلات التقارير والآحادية الحركية وتصفية الضوضاء والترددات.", status: "نشط 100%" },
    { lvl: 2, title: "Relational Consciousness (الوعي بالعلاقات)", desc: "توليد شبكات الارتباط المعرفي المباشر وغير المباشر بين الكيانات المستخرجة.", status: "نشط 100%" },
    { lvl: 3, title: "Pattern Consciousness (الوعي بالأنماط)", desc: "اكتشاف التحركات الدورية الشاذة و وتيرة نشاط قوافل التمويد الصحراوية.", status: "نشط 100%" },
    { lvl: 4, title: "Inferential Consciousness (استنتاج الثغرات)", desc: "محاكاة الاهداف المخفية وسد فجوات المعطيات المفقودة استناداً على المرجعية التاريخية.", status: "نشط - قيد الاستدلال" },
    { lvl: 5, title: "Strategic Consciousness (الوعي الاستراتيجي التنبئي)", desc: "بناء تقديرات أمن قومي وسيناريوهات بديلة موازية واتخاذ قرارات التدخل.", status: "في طور الاستشعار" },
  ];

  // Hypotheses presets
  const hypotheses = [
    {
      id: "h1",
      title: "تهريب صواريخ تكتيكية عبر ممر حريب الصحراوي",
      urgency: "CRITICAL",
      probability: 88,
      narrative: "تفيد الأنماط المتسلسلة لتردد الاتصالات خلال الـ 48 ساعة الماضية وربطها بالملف 12 وجود نية لنقل حوامل صواريخ مفككة ومخبأة داخل شاحنات صهريج وقود لضمان المرور الآمن عبر نقاط التفتيش الشرقية.",
      recommendations: [
        "إقامة كمين متحرك غير معلن فرقة الطوارئ عند الخرج الجنوبي لصحراء السبعتين.",
        "تنسيق الاتصال الصامت مع مسيرات الاستطلاع لتدقيق الفحص الحراري لكافة الصهاريج الطارئة.",
      ]
    },
    {
      id: "h2",
      title: "التنسيق المالي المشبوه خلف واجهة شركة الصرافة",
      urgency: "HIGH",
      probability: 74,
      narrative: "مطابقة الحوالات المالية الخمس الأخيرة المذكورة بمحاضر الاستجواب في الملف 07 تدل على أن الخلية بصدد تسليم دفعة مالية عاجلة لشراء مركبات دفع رباعي بديلة تمهيداً للتراجع والانسحاب لخطوط الحماية الخلفية بمأرب.",
      recommendations: [
        "طلب تجميد فوري وتعليق رخص التداول الداخلي لشركة الصرافة المتورطة.",
        "القبض على الوسيط طارق الفضلي قبل إتمام صرف المعاملات الحركية.",
      ]
    }
  ];

  return (
    <div id="sou-icon-nexus-page" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Consciousness Levels (1 Column) */}
      <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md space-y-4">
        <div className="border-b border-[#232d38] pb-3">
          <h2 className="text-md font-bold text-[#f8fafc] flex items-center gap-2">
            <span>⏣</span> مستويات وعي وإدراك الذكاء الاصطناعي (ICON)
          </h2>
          <p className="text-xs text-[#94a3b8] mt-1">يتحرك الإدراك المعرفي لنظام إيكون تصاعدياً عبر 5 مستويات تكتيكية.</p>
        </div>

        <div className="space-y-3">
          {levels.map((item) => (
            <div
              key={item.lvl}
              onClick={() => setActiveLevel(item.lvl)}
              className={`p-3 rounded border text-xs cursor-pointer transition-all ${
                activeLevel === item.lvl
                  ? "bg-[#1e293b] border-[#ffa726]"
                  : "bg-[#0c0f12] border-[#232d38] hover:border-[#475569]"
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#e2e8f0]">المستوى {item.lvl}: {item.title}</span>
                <span
                  className={`text-[9.5px] px-1.5 py-0.2 rounded font-bold ${
                    item.lvl <= activeLevel ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <p className="text-[11px] text-[#94a3b8] mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#232d38] text-xs flex justify-between items-center text-[#64748b]">
          <span>معدل التعلم الذاتي التراكمي:</span>
          <span className="font-mono text-cyan-400 font-bold">{learningRate}% (تعلم نشط)</span>
        </div>
      </div>

      {/* Memory Nucleus & Live Hypotheses (2 Columns) */}
      <div className="lg:col-span-2 space-y-6">
        {/* Memory Nucleus node views */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <h3 className="text-md font-bold text-[#f8fafc] mb-3 border-b border-[#232d38] pb-3">
            🧠 نواة الذاكرة التراكمية لوحدة الاستطلاع والوعي
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-[#0c0f12] border border-[#232d38] rounded">
              <span className="text-xl block">⏱️</span>
              <p className="font-bold text-[#e2e8f0] mt-1">الذاكرة الآنية</p>
              <p className="text-[10px] text-cyan-400 font-mono mt-1">11 معاملة نشطة</p>
            </div>
            <div className="p-3 bg-[#0c0f12] border border-[#232d38] rounded">
              <span className="text-xl block">📂</span>
              <p className="font-bold text-[#e2e8f0] mt-1">الذاكرة قصيرة المدى</p>
              <p className="text-[10px] text-cyan-400 font-mono mt-1">74 واقعة مرصودة</p>
            </div>
            <div className="p-3 bg-[#0c0f12] border border-[#232d38] rounded">
              <span className="text-xl block">💾</span>
              <p className="font-bold text-[#e2e8f0] mt-1">الذاكرة طويلة المدى</p>
              <p className="text-[10px] text-cyan-400 font-mono mt-1">452 كيان مخزن</p>
            </div>
            <div className="p-3 bg-[#0c0f12] border border-[#232d38] rounded">
              <span className="text-xl block">🛡️</span>
              <p className="font-bold text-[#e2e8f0] mt-1">ذاكرة المهددات</p>
              <p className="text-[10px] text-rose-400 font-mono mt-1">حرجة الأمان</p>
            </div>
          </div>
        </div>

        {/* Dynamic Hypothesis Engine results */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <h3 className="text-md font-bold text-orange-400 mb-3 border-b border-[#232d38] pb-3 flex items-center gap-1.5">
            <span>⚙️</span> مولد البدائل والفرضيات التكتيكية الاستخباراتية (Compas Hypothesis)
          </h3>

          <div className="space-y-4">
            {hypotheses.map((hyp) => (
              <div
                key={hyp.id}
                onClick={() => setSelectedHypothesis(selectedHypothesis === hyp.id ? null : hyp.id)}
                className="bg-[#0c0f12] border border-[#232d38] hover:border-orange-500/30 p-4 rounded text-xs leading-relaxed cursor-pointer transition-all space-y-3"
              >
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-[#ffb74d] text-sm">{hyp.title}</h4>
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-500/10 text-orange-400 px-1.5 py-0.2 rounded font-bold">{hyp.probability}% ترجيح</span>
                    <span className="text-[10px] text-[#64748b]">انقر للتفصيل 🗗</span>
                  </div>
                </div>

                <p className="text-[#cbd5e1]">{hyp.narrative}</p>

                {selectedHypothesis === hyp.id && (
                  <div className="bg-[#141a21] p-3 border-r-2 border-[#ffa726] rounded text-[11px] text-[#e2e8f0] mt-2 space-y-2">
                    <p className="font-bold text-[#ff9800]">⭐ التوصيات الإجرائية الطارئة الموصى بها:</p>
                    <ul className="list-decimal list-inside space-y-1">
                      {hyp.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
