import { Link } from "react-router";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg flex items-center justify-center px-4">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#00FFFF]/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 text-center">
        <img
          src="/images/hero-anime.jpg"
          alt="Lost"
          className="w-64 h-64 rounded-full mx-auto mb-8 border-4 border-[#00FFFF]/20 object-cover"
        />
        <h1
          className="text-8xl font-black mb-4"
          style={{
            background: "linear-gradient(135deg, #00FFFF, #00BFFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textShadow: "0 0 40px rgba(0,255,255,0.3)",
          }}
        >
          404
        </h1>
        <p className="text-2xl text-white font-bold mb-2">ضائع في الفراغ الرقمي</p>
        <p className="text-gray-400 mb-8 max-w-md">
          الصفحة التي تبحث عنها غير موجودة في مملكة نيكسوس. ربما تم حذفها أو نقلها.
        </p>
        <div className="flex items-center gap-4 justify-center">
          <Link to="/" className="neon-btn flex items-center gap-2">
            <Home className="w-5 h-5" />
            الرئيسية
          </Link>
          <Link to="/dashboard" className="neon-btn-outline flex items-center gap-2">
            <ArrowLeft className="w-5 h-5" />
            لوحة التحكم
          </Link>
        </div>
      </div>
    </div>
  );
}
