import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  ArrowLeft,
  Zap,
  Plus,
  Minus,
  Trophy,
  Crown,
  Users,
} from "lucide-react";

export default function PointsPage() {
  const { user, isAdmin, isSupervisor } = useAuth();
  const [selectedMember, setSelectedMember] = useState<number | null>(null);
  const [pointsAmount, setPointsAmount] = useState("");
  const [pointsReason, setPointsReason] = useState("");
  const [action, setAction] = useState<"add" | "deduct">("add");

  const utils = trpc.useUtils();
  const { data: myPoints } = trpc.points.myPoints.useQuery();
  const { data: usersList } = trpc.user.list.useQuery(undefined, {
    enabled: isAdmin,
  });
  const { data: pointLogs } = trpc.points.logs.useQuery(undefined, {
    enabled: isSupervisor,
  });

  const addPoints = trpc.points.add.useMutation({
    onSuccess: () => {
      utils.points.logs.invalidate();
      utils.user.list.invalidate();
      setSelectedMember(null);
      setPointsAmount("");
      setPointsReason("");
    },
  });

  const deductPoints = trpc.points.deduct.useMutation({
    onSuccess: () => {
      utils.points.logs.invalidate();
      utils.user.list.invalidate();
      setSelectedMember(null);
      setPointsAmount("");
      setPointsReason("");
    },
  });

  const handlePointsAction = () => {
    if (!selectedMember || !pointsAmount) return;
    const amount = parseInt(pointsAmount);
    if (action === "add") {
      addPoints.mutate({ userId: selectedMember, amount, reason: pointsReason });
    } else {
      deductPoints.mutate({ userId: selectedMember, amount, reason: pointsReason });
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg">
      <header className="border-b border-[#00FFFF]/10 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-[#00FFFF]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-[#FFD700]" />
            <span className="text-xl font-black text-white">نظام النقاط</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FFA500] flex items-center justify-center text-black font-bold text-sm">
            <Trophy className="w-5 h-5" />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* My Points Hero */}
        <div className="relative rounded-2xl overflow-hidden mb-8">
          <img
            src="/images/points-anime.jpg"
            alt="Points"
            className="w-full h-[250px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
          <div className="absolute bottom-0 right-0 p-8 text-center w-full">
            <Trophy className="w-12 h-12 text-[#FFD700] mx-auto mb-3" />
            <p className="text-gray-300 text-lg mb-1">نقاطك الحالية</p>
            <p
              className="text-6xl font-black"
              style={{
                background: "linear-gradient(135deg, #FFD700, #FFA500)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {myPoints?.points || user?.points || 0}
            </p>
          </div>
        </div>

        {/* Supervisor / Admin - Points Management */}
        {(isSupervisor || isAdmin) && (
          <>
            <div className="flex items-center gap-3 mb-6">
              <Crown className="w-6 h-6 text-[#FFD700]" />
              <h2 className="text-2xl font-black text-[#FFD700]">إدارة النقاط</h2>
              <div className="flex-1 h-px bg-[#FFD700]/20" />
            </div>

            {/* Add/Deduct Points */}
            <div className="glass-panel p-6 mb-8">
              <h3 className="text-lg font-bold text-white mb-4">إضافة / خصم نقاط</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2 font-bold">العضو</label>
                  <select
                    value={selectedMember || ""}
                    onChange={(e) => setSelectedMember(Number(e.target.value))}
                    className="neon-input"
                  >
                    <option value="">اختر عضو...</option>
                    {usersList?.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.displayName || u.username} ({u.points} نقطة)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2 font-bold">الكمية</label>
                  <input
                    type="number"
                    value={pointsAmount}
                    onChange={(e) => setPointsAmount(e.target.value)}
                    className="neon-input"
                    placeholder="عدد النقاط"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2 font-bold">السبب</label>
                  <input
                    type="text"
                    value={pointsReason}
                    onChange={(e) => setPointsReason(e.target.value)}
                    className="neon-input"
                    placeholder="سبب الإضافة/الخصم"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setAction("add")}
                  className={`flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                    action === "add"
                      ? "bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black"
                      : "bg-[#111] text-gray-400 border border-gray-700"
                  }`}
                >
                  <Plus className="w-5 h-5" />
                  إضافة
                </button>
                <button
                  onClick={() => setAction("deduct")}
                  className={`flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                    action === "deduct"
                      ? "bg-gradient-to-r from-red-500 to-red-700 text-white"
                      : "bg-[#111] text-gray-400 border border-gray-700"
                  }`}
                >
                  <Minus className="w-5 h-5" />
                  خصم
                </button>
              </div>

              <button
                onClick={handlePointsAction}
                disabled={!selectedMember || !pointsAmount || (action === "add" ? addPoints.isPending : deductPoints.isPending)}
                className="w-full neon-btn mt-4 py-3 disabled:opacity-50"
              >
                {action === "add" ? <Plus className="w-5 h-5 inline ml-2" /> : <Minus className="w-5 h-5 inline ml-2" />}
                تنفيذ
              </button>
            </div>

            {/* Points Logs */}
            <div className="glass-panel overflow-hidden">
              <div className="p-4 border-b border-[#FFD700]/20 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#FFD700]" />
                <h3 className="text-lg font-bold text-white">سجل النقاط</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-[#111]">
                      <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">العضو</th>
                      <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">الكمية</th>
                      <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">السبب</th>
                      <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pointLogs?.map((log: any) => (
                      <tr key={log.id} className="border-b border-[#FFD700]/5 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-white text-sm">{log.userId}</td>
                        <td className={`px-4 py-3 font-bold text-sm ${log.amount > 0 ? "text-[#FFD700]" : "text-red-400"}`}>
                          {log.amount > 0 ? "+" : ""}{log.amount}
                        </td>
                        <td className="px-4 py-3 text-gray-300 text-sm">{log.reason}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">
                          {new Date(log.createdAt).toLocaleDateString("ar-SA")}
                        </td>
                      </tr>
                    ))}
                    {(!pointLogs || pointLogs.length === 0) && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                          لا يوجد سجل نقاط
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
