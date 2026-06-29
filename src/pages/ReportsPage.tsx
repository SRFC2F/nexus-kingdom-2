import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import {
  ArrowLeft,
  AlertTriangle,
  Clock,
  Check,
  VolumeX,
  Ban,
  X,
  MessageCircle,
  Eye,
  ChevronRight,
} from "lucide-react";

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [muteHours, setMuteHours] = useState("24");

  const utils = trpc.useUtils();
  const { data: reports, isLoading } = trpc.report.list.useQuery();

  const resolveReport = trpc.report.resolve.useMutation({
    onSuccess: () => {
      utils.report.list.invalidate();
      setSelectedReport(null);
    },
  });

  const handleResolve = (action: "dismiss" | "mute" | "ban") => {
    if (!selectedReport) return;
    resolveReport.mutate({
      id: selectedReport.id,
      action,
      muteDuration: action === "mute" ? parseInt(muteHours) : undefined,
    });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg">
      <header className="border-b border-[#FF4500]/20 bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/admin-panel" className="text-gray-400 hover:text-[#00FFFF]">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-[#FF4500]" />
              <span className="text-xl font-black text-[#FF4500]">صندوق البلاغات</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<AlertTriangle className="w-5 h-5" />}
            label="الكل"
            value={reports?.length || 0}
            color="#00FFFF"
          />
          <StatCard
            icon={<Clock className="w-5 h-5" />}
            label="معلق"
            value={reports?.filter((r) => r.status === "pending").length || 0}
            color="#FFD700"
          />
          <StatCard
            icon={<Check className="w-5 h-5" />}
            label="تم الحسم"
            value={reports?.filter((r) => r.status === "dismissed").length || 0}
            color="#32CD32"
          />
          <StatCard
            icon={<Ban className="w-5 h-5" />}
            label="محظور"
            value={reports?.filter((r) => r.status === "banned").length || 0}
            color="#FF0000"
          />
        </div>

        {/* Reports List */}
        <div className="glass-panel overflow-hidden">
          <div className="p-4 border-b border-[#FF4500]/20 flex items-center gap-2">
            <Eye className="w-5 h-5 text-[#FF4500]" />
            <h2 className="text-lg font-bold text-white">البلاغات الواردة</h2>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-10 h-10 border-4 border-[#FF4500] border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : reports?.length === 0 ? (
            <div className="text-center py-12">
              <Check className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">لا توجد بلاغات</p>
              <p className="text-gray-600 text-sm">الجميع يلتزم بالقواعد!</p>
            </div>
          ) : (
            <div className="divide-y divide-[#00FFFF]/5">
              {reports?.map((report) => (
                <div
                  key={report.id}
                  className="p-4 hover:bg-white/5 transition-colors cursor-pointer"
                  onClick={() => setSelectedReport(report)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          report.status === "pending"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : report.status === "dismissed"
                            ? "bg-green-500/20 text-green-400"
                            : report.status === "muted"
                            ? "bg-orange-500/20 text-orange-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {report.targetType === "message" ? (
                          <MessageCircle className="w-5 h-5" />
                        ) : (
                          <AlertTriangle className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white font-bold text-sm">
                            بلاغ على {report.targetType === "message" ? "رسالة" : report.targetType === "comment" ? "تعليق" : "منشور"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              report.status === "pending"
                                ? "bg-yellow-500/20 text-yellow-400"
                                : report.status === "dismissed"
                                ? "bg-green-500/20 text-green-400"
                                : report.status === "muted"
                                ? "bg-orange-500/20 text-orange-400"
                                : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {report.status === "pending"
                              ? "معلق"
                              : report.status === "dismissed"
                              ? "تم الحسم"
                              : report.status === "muted"
                              ? "مكتوم"
                              : "محظور"}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm mb-1">
                          من: {report.reporterName || "مجهول"} | السبب: {report.reason || "غير محدد"}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {new Date(report.createdAt).toLocaleString("ar-SA")}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Resolve Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="glass-panel p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">معالجة البلاغ</h3>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="bg-[#111] rounded-xl p-4 mb-6">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="w-5 h-5 text-[#FF4500]" />
                <span className="text-white font-bold">تفاصيل البلاغ</span>
              </div>
              <p className="text-gray-400 text-sm mb-2">
                <span className="text-gray-300">النوع:</span>{" "}
                {selectedReport.targetType === "message"
                  ? "رسالة"
                  : selectedReport.targetType === "comment"
                  ? "تعليق"
                  : "منشور"}
              </p>
              <p className="text-gray-400 text-sm mb-2">
                <span className="text-gray-300">السبب:</span> {selectedReport.reason || "غير محدد"}
              </p>
              <p className="text-gray-400 text-sm">
                <span className="text-gray-300">التاريخ:</span>{" "}
                {new Date(selectedReport.createdAt).toLocaleString("ar-SA")}
              </p>
            </div>

            {selectedReport.status === "pending" && (
              <>
                <p className="text-gray-300 text-sm mb-3 font-bold">اختر الإجراء:</p>

                {/* Mute Duration */}
                <div className="mb-4">
                  <label className="block text-gray-400 text-xs mb-1">مدة الكتم (ساعات)</label>
                  <input
                    type="number"
                    value={muteHours}
                    onChange={(e) => setMuteHours(e.target.value)}
                    className="neon-input"
                    min="1"
                    max="720"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => handleResolve("dismiss")}
                    className="p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition-colors flex flex-col items-center gap-2"
                  >
                    <Check className="w-6 h-6" />
                    <span className="text-sm font-bold">حسم</span>
                  </button>
                  <button
                    onClick={() => handleResolve("mute")}
                    className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 hover:bg-orange-500/20 transition-colors flex flex-col items-center gap-2"
                  >
                    <VolumeX className="w-6 h-6" />
                    <span className="text-sm font-bold">كتم</span>
                  </button>
                  <button
                    onClick={() => handleResolve("ban")}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors flex flex-col items-center gap-2"
                  >
                    <Ban className="w-6 h-6" />
                    <span className="text-sm font-bold">حظر</span>
                  </button>
                </div>
              </>
            )}

            {selectedReport.status !== "pending" && (
              <div className="text-center py-4">
                <Check className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <p className="text-green-400 font-bold">تم معالجة هذا البلاغ</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="glass-panel p-4 flex items-center gap-3">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {icon}
      </div>
      <div>
        <p className="text-xl font-black" style={{ color }}>
          {value}
        </p>
        <p className="text-gray-400 text-xs">{label}</p>
      </div>
    </div>
  );
}
