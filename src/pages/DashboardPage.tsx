import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import {
  Newspaper,
  Camera,
  MessageCircle,
  Zap,
  Shield,
  Crown,
  AlertTriangle,
  LogOut,
  ChevronLeft,
  User,
  Settings,
  BarChart3,
} from "lucide-react";

export default function DashboardPage() {
  const { user, isAdmin, isSupervisor, logout } = useAuth();

  const cards = [
    {
      title: "الخط الإمبراطوري",
      description: "منشورات وتحديثات فصيلك",
      icon: <Newspaper className="w-8 h-8" />,
      to: "/feed",
      color: "from-[#00FFFF] to-[#00BFFF]",
      image: "/images/feed-anime.jpg",
    },
    {
      title: "القصص",
      description: "قصص مؤقتة ٢٤ ساعة",
      icon: <Camera className="w-8 h-8" />,
      to: "/stories",
      color: "from-[#00BFFF] to-[#0080FF]",
      image: "/images/guardian-anime.jpg",
    },
    {
      title: "الرسائل",
      description: "تواصل خاص مع الأعضاء",
      icon: <MessageCircle className="w-8 h-8" />,
      to: "/messenger",
      color: "from-[#00FFFF] to-[#00D4FF]",
      image: "/images/messenger-anime.jpg",
    },
    {
      title: "نظام النقاط",
      description: "نقاطك وترتيبك",
      icon: <Zap className="w-8 h-8" />,
      to: "/points",
      color: "from-[#FFD700] to-[#FFA500]",
      image: "/images/points-anime.jpg",
    },
    {
      title: "فصيلك",
      description: "معلومات فصيلك",
      icon: <Shield className="w-8 h-8" />,
      to: "/feed",
      color: "from-[#00BFFF] to-[#4169E1]",
      image: "/images/guild-hall.jpg",
    },
    {
      title: "الملف الشخصي",
      description: "إعدادات حسابك",
      icon: <User className="w-8 h-8" />,
      to: "/profile-setup",
      color: "from-[#FF69B4] to-[#DA70D6]",
      image: "/images/avatar-cyber.jpg",
    },
  ];

  const adminCards = [
    {
      title: "لوحة الأدمن",
      description: "إدارة المستخدمين والحظر",
      icon: <Crown className="w-8 h-8" />,
      to: "/admin-panel",
      color: "from-[#FF0000] to-[#FF4500]",
      image: "/images/admin-overlord.jpg",
    },
    {
      title: "صندوق البلاغات",
      description: "بلاغات المستخدمين",
      icon: <AlertTriangle className="w-8 h-8" />,
      to: "/reports",
      color: "from-[#FF4500] to-[#FF6347]",
      image: "/images/report-anime.jpg",
    },
    {
      title: "الإحصائيات",
      description: "إحصائيات النظام",
      icon: <BarChart3 className="w-8 h-8" />,
      to: "/admin-panel",
      color: "from-[#32CD32] to-[#00FF00]",
      image: "/images/battle-scene.jpg",
    },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg">
      {/* Header */}
      <header className="border-b border-[#00FFFF]/10 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-[#00FFFF]" />
              <span className="text-xl font-black text-[#00FFFF]">نيكسوس</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black font-bold">
                {user?.displayName?.[0] || user?.username?.[0] || "?"}
              </div>
              <div className="hidden md:block">
                <p className="text-white text-sm font-bold">
                  {user?.displayName || user?.username}
                </p>
                <p className="text-[#00FFFF] text-xs">
                  {isAdmin ? "أدمن" : isSupervisor ? "مشرف" : "عضو"}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
              title="خروج"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">
            أهلاً بك،{" "}
            <span className="text-[#00FFFF]">{user?.displayName || user?.username}</span>
          </h1>
          <p className="text-gray-400">
            نقاطك: <span className="text-[#00FFFF] font-bold">{user?.points || 0}</span> | فصيلك:{" "}
            <span className="text-[#00BFFF] font-bold">#{user?.guildId || "غير محدد"}</span>
          </p>
        </div>

        {/* Main Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {cards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group relative overflow-hidden rounded-2xl border border-[#00FFFF]/10 hover:border-[#00FFFF]/50 transition-all duration-300"
            >
              <div className="absolute inset-0">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent" />
              </div>
              <div className="relative p-6 min-h-[200px] flex flex-col justify-end">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-black mb-4 group-hover:scale-110 transition-transform`}>
                  {card.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                  {card.title}
                  <ChevronLeft className="w-4 h-4 text-[#00FFFF] opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-gray-400 text-sm">{card.description}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Admin Section */}
        {isAdmin && (
          <>
            <div className="flex items-center gap-3 mb-6">
              <Crown className="w-6 h-6 text-red-500" />
              <h2 className="text-2xl font-black text-red-500">منطقة الأدمن</h2>
              <div className="flex-1 h-px bg-red-500/20" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {adminCards.map((card) => (
                <Link
                  key={card.title}
                  to={card.to}
                  className="group relative overflow-hidden rounded-2xl border border-red-500/20 hover:border-red-500/60 transition-all duration-300"
                >
                  <div className="absolute inset-0">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent" />
                  </div>
                  <div className="relative p-6 min-h-[180px] flex flex-col justify-end">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                      {card.icon}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                      {card.title}
                      <ChevronLeft className="w-4 h-4 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-gray-400 text-sm">{card.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        {/* Supervisor Section */}
        {isSupervisor && !isAdmin && (
          <>
            <div className="flex items-center gap-3 mb-6">
              <Settings className="w-6 h-6 text-[#FFD700]" />
              <h2 className="text-2xl font-black text-[#FFD700]">منطقة المشرف</h2>
              <div className="flex-1 h-px bg-[#FFD700]/20" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Link
                to="/points"
                className="group relative overflow-hidden rounded-2xl border border-[#FFD700]/20 hover:border-[#FFD700]/60 transition-all duration-300"
              >
                <div className="absolute inset-0">
                  <img
                    src="/images/points-anime.jpg"
                    alt="Points"
                    className="w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent" />
                </div>
                <div className="relative p-6 min-h-[180px] flex flex-col justify-end">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#FFD700] to-[#FFA500] flex items-center justify-center text-black mb-4 group-hover:scale-110 transition-transform">
                    <Zap className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">إدارة النقاط</h3>
                  <p className="text-gray-400 text-sm">إضافة/خصم نقاط من الأعضاء</p>
                </div>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
