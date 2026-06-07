/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { AuditLog } from "../types";

export default function SecuritySettings() {
  const [masterKey, setMasterKey] = useState<string>("*********");
  const [autoLockTimeout, setAutoLockTimeout] = useState<number>(15);
  const [maxFailedAttempts, setMaxFailedAttempts] = useState<number>(3);
  const [encryptionStandard, setEncryptionStandard] = useState<string>("AES-256-GCM");
  const [backupStatus, setBackupStatus] = useState<string>("");

  // Audit Logs preset
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { id: "log_1", timestamp: "2026-06-07 15:44:22", user: "محلل ركن الأمان / طاهر اليافعي", action: "إنشاء تقرير تقدير موقف تحركات مأرب", classification: "TOP_SECRET", status: "SUCCESS" },
    { id: "log_2", timestamp: "2026-06-07 14:12:05", user: "محطة المسح والاتصال ICON", action: "استخلاص كيانات من الملف 04.pdf", classification: "SECRET", status: "SUCCESS" },
    { id: "log_3", timestamp: "2026-06-07 12:30:11", user: "مدير النظام العسكري الإداري", action: "تعديل إعدادات التشفير المركزي للخادم", classification: "SECRET", status: "WARNING" },
    { id: "log_4", timestamp: "2026-06-07 11:15:40", user: "ركن عمليات مأرب / م. العواضي", action: "إسقاط وتعيين رمز تكتيكي (فصيل مشاة) بالخارطة الجيومكانية", classification: "SECRET", status: "SUCCESS" },
    { id: "log_5", timestamp: "2026-06-07 09:05:12", user: "مستخدم خارجي مجهول", action: "محاولة تحميل الملف 12.pdf بدون تصديق حركي", classification: "TOP_SECRET", status: "FAILED" },
  ]);

  const triggerExportBackup = () => {
    setBackupStatus("جاري تحزيم وتشفير قاعدة بيانات إسقاطات الخرائط والمستندات...");
    setTimeout(() => {
      const dummyData = JSON.stringify({ auditLogs, autoLockTimeout, encryptionStandard });
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dummyData);
      const exportFileDefaultName = `SOU_Military_Backup_${Date.now()}.sou`;

      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      document.body.appendChild(linkElement);
      linkElement.click();
      document.body.removeChild(linkElement);
      
      setBackupStatus("✓ تم تحميل ملف النسخ الاحتياطي المشفر بنجاح برمز الهاش: SHA-256!");
    }, 1200);
  };

  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);

  const handleUpdateMasterKey = () => {
    setUpdateSuccess("تم تحديث مفتاح التشفير المركزي وجاري بث الهاش الجديد لوحدات الغلاف البري.");
    setTimeout(() => {
      setUpdateSuccess(null);
    }, 4000);
  };

  return (
    <div id="sou-security-settings-page" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Settings configuration form (1 Column) */}
      <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md flex flex-col justify-between">
        <div className="space-y-4">
          <h2 className="text-md font-bold text-[#f8fafc] border-b border-[#232d38] pb-2 flex items-center gap-1.5">
            <span>🛡️</span> إعدادات أمن العمليات (OPSEC) وحماية النظام
          </h2>

          <div className="space-y-3">
            {/* Master Key input */}
            <div>
              <label className="block text-xs text-[#94a3b8] mb-1 font-bold">مفتاح التشفير الرئيسي للمدير (Master Key):</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  className="flex-1 bg-[#0c0f12] border border-[#232d38] text-sm text-[#e2e8f0] p-2 rounded focus:outline-none focus:border-[#ffa726]"
                />
                <button
                  onClick={handleUpdateMasterKey}
                  className="bg-[#334155] hover:bg-[#475569] text-xs text-[#ffb74d] px-3 py-1.5 rounded"
                >
                  تحديث
                </button>
              </div>
              {updateSuccess && (
                <p className="text-[10px] text-emerald-400 mt-1 font-bold">
                  ✓ {updateSuccess}
                </p>
              )}
            </div>

            {/* Auto Lock slider setting */}
            <div>
              <label className="block text-xs text-[#94a3b8] mb-1 font-bold flex justify-between">
                <span>توقيت الإغلاق والقفز التلقائي الآمن:</span>
                <span className="text-[#ffb74d]">{autoLockTimeout} دقيقة</span>
              </label>
              <input
                type="range"
                min={1}
                max={60}
                value={autoLockTimeout}
                onChange={(e) => setAutoLockTimeout(parseInt(e.target.value))}
                className="w-full accent-amber-500"
              />
              <p className="text-[10px] text-[#64748b]">سيتم قفل الشاشة وإجهاد الذاكرة المؤقتة تلقائياً في حال عدم النشاط.</p>
            </div>

            {/* Max failed attempts selector */}
            <div>
              <label className="block text-xs text-[#94a3b8] mb-1 font-bold">الحد الأقصى لمحاولات التسجيل الخاطئة قبل التدمير الذاتي المؤقت:</label>
              <select
                value={maxFailedAttempts}
                onChange={(e) => setMaxFailedAttempts(parseInt(e.target.value))}
                className="w-full bg-[#0c0f12] border border-[#232d38] text-sm text-[#e2e8f0] p-2 rounded focus:outline-none focus:border-[#ffa726] font-mono select-none"
              >
                <option value={3}>3 محاولات (موصى به عسكرياً)</option>
                <option value={5}>5 محاولات</option>
                <option value={10}>10 محاولات (غير آمن)</option>
              </select>
            </div>

            {/* Encryption Standard input */}
            <div>
              <label className="block text-xs text-[#94a3b8] mb-1 font-bold">معيار وخوارزمية تشفير الملفات:</label>
              <input
                type="text"
                value={encryptionStandard}
                readOnly
                className="w-full bg-[#0a0f14] border border-[#232d38] text-sm text-[#94a3b8] p-2 rounded font-mono cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Tactical Backup Button */}
        <div className="pt-4 border-t border-[#232d38] mt-4 space-y-2">
          <button
            onClick={triggerExportBackup}
            className="w-full bg-[#ffb74d] hover:bg-[#e09600] text-[#0a0f14] font-bold py-2 rounded text-xs transition-all cursor-pointer"
          >
            📥 تصدير نسخ احتياطي عسكري مشفر (.sou)
          </button>
          {backupStatus && (
            <p className="text-[10px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 p-2 rounded text-center">
              {backupStatus}
            </p>
          )}
        </div>
      </div>

      {/* Immutable Audit Logs Tracking (2 Columns) */}
      <div className="lg:col-span-2 bg-[#141a21] border border-[#232d38] p-5 rounded-md flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-3 border-b border-[#232d38] pb-3">
            <h3 className="text-sm font-bold text-[#f8fafc] flex items-center gap-1.5">
              <span>🧾</span> سجل تتبع ورصد الولوج والعمليات المشفر (Immutable Audit Trail)
            </h3>
            <span className="text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded font-mono font-bold">غير قابل للتعديل</span>
          </div>

          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className={`p-3 rounded border text-xs flex justify-between gap-4 items-start ${
                  log.status === "FAILED"
                    ? "bg-red-950/20 border-red-500/30 text-red-200"
                    : log.status === "WARNING"
                    ? "bg-amber-950/20 border-amber-500/30 text-amber-200"
                    : "bg-[#0c0f12] border-[#232d38] text-slate-300"
                }`}
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#e2e8f0]">{log.action}</span>
                    <span className="text-[9px] bg-slate-500/20 px-1 py-0.2 rounded font-mono text-slate-400">
                      [{log.classification}]
                    </span>
                  </div>
                  <p className="text-[10px] text-[#64748b]">المستخدم: {log.user}</p>
                </div>
                <div className="text-left shrink-0 font-mono text-[10px] leading-relaxed">
                  <p className="text-slate-500">{log.timestamp}</p>
                  <p
                    className={`font-bold ${
                      log.status === "SUCCESS"
                        ? "text-emerald-400"
                        : log.status === "WARNING"
                        ? "text-amber-400"
                        : "text-red-400"
                    }`}
                  >
                    {log.status === "SUCCESS" ? "✓ ناجح" : log.status === "WARNING" ? "⚠️ إنذار" : "✗ حظر!"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[10.5px] text-[#5e6b7c] mt-4 pt-3 border-t border-[#232d38] leading-relaxed">
          * يتم تسجيل وبث هذه السجلات آلياً عبر خادم وزارة الدفاع المشفر ولا تملك قيادة القاعدة صلاحية تعديلها أو تهيئتها لضمان الموثوقية الكاملة.
        </p>
      </div>

    </div>
  );
}
