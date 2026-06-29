import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  Shield,
  ArrowLeft,
  Crown,
  Users,
  Ban,
  Trash2,
  Edit3,
  Lock,
  Search,
  AlertTriangle,
  Check,
} from "lucide-react";

export default function AdminPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState<any>(null);
  const [resetPasswordUser, setResetPasswordUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");

  const utils = trpc.useUtils();
  const { data: usersList, isLoading } = trpc.user.list.useQuery();
  const { data: bannedIps } = trpc.user.getBannedIps.useQuery();

  const updateUser = trpc.user.update.useMutation({
    onSuccess: () => {
      utils.user.list.invalidate();
      setEditingUser(null);
    },
  });

  const deleteUser = trpc.user.delete.useMutation({
    onSuccess: () => utils.user.list.invalidate(),
  });

  const banIp = trpc.user.banIp.useMutation({
    onSuccess: () => {
      utils.user.list.invalidate();
      utils.user.getBannedIps.invalidate();
    },
  });

  const unbanIp = trpc.user.unbanIp.useMutation({
    onSuccess: () => {
      utils.user.list.invalidate();
      utils.user.getBannedIps.invalidate();
    },
  });

  const resetPassword = trpc.user.resetPassword.useMutation({
    onSuccess: () => {
      setResetPasswordUser(null);
      setNewPassword("");
    },
  });

  const filteredUsers = usersList?.filter(
    (u) =>
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg">
      {/* Header */}
      <header className="border-b border-red-500/20 bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-gray-400 hover:text-[#00FFFF]">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-red-500" />
              <span className="text-xl font-black text-red-500">لوحة الأدمن</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white font-bold text-sm">
              {user?.displayName?.[0] || "A"}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<Users className="w-6 h-6" />}
            label="إجمالي المستخدمين"
            value={usersList?.length || 0}
            color="#00FFFF"
          />
          <StatCard
            icon={<Ban className="w-6 h-6" />}
            label="المحظورون"
            value={usersList?.filter((u) => u.isBanned).length || 0}
            color="#FF0000"
          />
          <StatCard
            icon={<Shield className="w-6 h-6" />}
            label="المشرفون"
            value={usersList?.filter((u) => u.role === "supervisor").length || 0}
            color="#FFD700"
          />
          <StatCard
            icon={<AlertTriangle className="w-6 h-6" />}
            label="الآي بيهات المحظورة"
            value={bannedIps?.length || 0}
            color="#FF4500"
          />
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00FFFF]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="neon-input pr-10"
              placeholder="بحث في المستخدمين..."
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="glass-panel overflow-hidden mb-8">
          <div className="p-4 border-b border-[#00FFFF]/10 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#00FFFF]" />
            <h2 className="text-lg font-bold text-white">المستخدمين</h2>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-10 h-10 border-4 border-[#00FFFF] border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#111]">
                    <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">المستخدم</th>
                    <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">الفصيل</th>
                    <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">الدور</th>
                    <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">النقاط</th>
                    <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">الحالة</th>
                    <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers?.map((u) => (
                    <tr key={u.id} className="border-b border-[#00FFFF]/5 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black font-bold text-sm">
                            {u.avatar ? (
                              <img src={u.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                              u.displayName?.[0] || u.username?.[0] || "?"
                            )}
                          </div>
                          <div>
                            <p className="text-white font-bold text-sm">{u.displayName || u.username}</p>
                            <p className="text-gray-500 text-xs">{u.email || "بدون إيميل"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-300 text-sm">{u.guildName || "-"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${
                            u.role === "admin"
                              ? "bg-red-500/20 text-red-400"
                              : u.role === "supervisor"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-blue-500/20 text-blue-400"
                          }`}
                        >
                          {u.role === "admin" ? "أدمن" : u.role === "supervisor" ? "مشرف" : "عضو"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#00FFFF] font-bold">{u.points}</td>
                      <td className="px-4 py-3">
                        {u.isBanned ? (
                          <span className="text-red-400 text-xs flex items-center gap-1">
                            <Ban className="w-3 h-3" /> محظور
                          </span>
                        ) : u.isMuted ? (
                          <span className="text-yellow-400 text-xs flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> مكتوم
                          </span>
                        ) : (
                          <span className="text-green-400 text-xs flex items-center gap-1">
                            <Check className="w-3 h-3" /> نشط
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingUser(u)}
                            className="p-2 text-gray-400 hover:text-[#00FFFF] hover:bg-[#00FFFF]/10 rounded-lg transition-colors"
                            title="تعديل"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setResetPasswordUser(u)}
                            className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition-colors"
                            title="تغيير كلمة المرور"
                          >
                            <Lock className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("هل أنت متأكد من حذف هذا المستخدم؟")) {
                                deleteUser.mutate({ id: u.id });
                              }
                            }}
                            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {!u.isBanned && (
                            <button
                              onClick={() => {
                                if (u.ipAddress) {
                                  banIp.mutate({
                                    userId: u.id,
                                    ip: u.ipAddress,
                                    reason: "Banned by admin",
                                  });
                                }
                              }}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                              title="حظر IP"
                              disabled={!u.ipAddress}
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Banned IPs */}
        <div className="glass-panel overflow-hidden">
          <div className="p-4 border-b border-red-500/20 flex items-center gap-2">
            <Ban className="w-5 h-5 text-red-500" />
            <h2 className="text-lg font-bold text-red-500">الآي بيهات المحظورة</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#111]">
                  <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">IP</th>
                  <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">السبب</th>
                  <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">التاريخ</th>
                  <th className="text-right px-4 py-3 text-gray-400 text-sm font-bold">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {bannedIps?.map((ip) => (
                  <tr key={ip.id} className="border-b border-red-500/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-red-400 font-mono text-sm">{ip.ip}</td>
                    <td className="px-4 py-3 text-gray-300 text-sm">{ip.reason}</td>
                    <td className="px-4 py-3 text-gray-500 text-sm">
                      {new Date(ip.createdAt).toLocaleDateString("ar-SA")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => unbanIp.mutate({ ip: ip.ip })}
                        className="text-green-400 hover:text-green-300 text-sm flex items-center gap-1"
                      >
                        <Check className="w-4 h-4" />
                        رفع الحظر
                      </button>
                    </td>
                  </tr>
                ))}
                {(!bannedIps || bannedIps.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      لا توجد آي بيهات محظورة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Edit User Modal */}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSave={(data) =>
            updateUser.mutate({ id: editingUser.id, ...data })
          }
        />
      )}

      {/* Reset Password Modal */}
      {resetPasswordUser && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="glass-panel p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-4">تغيير كلمة المرور</h3>
            <p className="text-gray-400 text-sm mb-4">
              المستخدم: {resetPasswordUser.displayName || resetPasswordUser.username}
            </p>
            <input
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="neon-input mb-4"
              placeholder="كلمة المرور الجديدة"
              dir="ltr"
            />
            <div className="flex items-center gap-3">
              <button onClick={() => setResetPasswordUser(null)} className="flex-1 neon-btn-outline py-3">
                إلغاء
              </button>
              <button
                onClick={() =>
                  newPassword &&
                  resetPassword.mutate({
                    id: resetPasswordUser.id,
                    newPassword,
                  })
                }
                disabled={!newPassword || resetPassword.isPending}
                className="flex-1 neon-btn py-3 disabled:opacity-50"
              >
                {resetPassword.isPending ? "جاري..." : "تغيير"}
              </button>
            </div>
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
    <div className="glass-panel p-4 flex items-center gap-4">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-black" style={{ color }}>
          {value}
        </p>
        <p className="text-gray-400 text-sm">{label}</p>
      </div>
    </div>
  );
}

function EditUserModal({
  user,
  onClose,
  onSave,
}: {
  user: any;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [displayName, setDisplayName] = useState(user.displayName || "");
  const [username, setUsername] = useState(user.username || "");
  const [gender, setGender] = useState(user.gender || "male");
  const [age, setAge] = useState(user.age?.toString() || "");
  const [role, setRole] = useState(user.role || "user");
  const [points, setPoints] = useState(user.points?.toString() || "0");

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
      <div className="glass-panel p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold text-white mb-4">تعديل المستخدم</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-bold">اسم المستخدم</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="neon-input"
            />
          </div>
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-bold">الاسم المعروض</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="neon-input"
            />
          </div>
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-bold">العمر</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="neon-input"
            />
          </div>
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-bold">الجنس</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="neon-input"
            >
              <option value="male">ذكر</option>
              <option value="female">أنثى</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-bold">الدور</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="neon-input"
            >
              <option value="user">عضو</option>
              <option value="supervisor">مشرف</option>
              <option value="admin">أدمن</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-300 text-sm mb-1 font-bold">النقاط</label>
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              className="neon-input"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 mt-6">
          <button onClick={onClose} className="flex-1 neon-btn-outline py-3">
            إلغاء
          </button>
          <button
            onClick={() =>
              onSave({
                username,
                displayName,
                gender: gender as "male" | "female",
                age: parseInt(age) || undefined,
                role: role as "user" | "supervisor" | "admin",
                points: parseInt(points) || 0,
              })
            }
            className="flex-1 neon-btn py-3"
          >
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
}
