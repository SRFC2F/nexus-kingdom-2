import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import {
  Shield,
  Swords,
  MessageCircle,
  Newspaper,
  Camera,
  Zap,
  Crown,
  ChevronLeft,
} from "lucide-react";

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg scanlines relative overflow-hidden">
      {/* Animated particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-[#00FFFF] opacity-20"
            style={{
              width: `${Math.random() * 4 + 1}px`,
              height: `${Math.random() * 4 + 1}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${Math.random() * 5 + 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Navigation */}
      <nav className="relative z-50 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-[#00FFFF]" />
          <span className="text-2xl font-black text-[#00FFFF]" style={{ textShadow: "0 0 20px rgba(0,255,255,0.5)" }}>
            مملكة نيكسوس ٢
          </span>
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="neon-btn flex items-center gap-2"
            >
              <Crown className="w-4 h-4" />
              لوحة التحكم
            </Link>
          ) : (
            <Link
              to="/login"
              className="neon-btn flex items-center gap-2"
            >
              تسجيل الدخول
              <ChevronLeft className="w-4 h-4" />
            </Link>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col lg:flex-row items-center justify-center min-h-[80vh] px-6 gap-12">
        <div className="text-center lg:text-right max-w-2xl">
          <h1
            className="text-5xl lg:text-7xl font-black mb-6 leading-tight"
            style={{
              background: "linear-gradient(135deg, #00FFFF 0%, #00BFFF 50%, #0080FF 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 30px rgba(0,255,255,0.4))",
            }}
          >
            مملكة نيكسوس
          </h1>
          <p className="text-xl text-gray-300 mb-4 leading-relaxed">
            عالم سايبربنك أنمي ملحمي. انضم إلى ممالك الفصائل، تحدث مع الحلفاء،
            شارك قصصك، واكسب النقاط في هذا العالم الرقمي المظلم.
          </p>
          <p className="text-[#00FFFF] text-lg mb-8 neon-text">
            اختر فصيلك. ابدأ رحلتك. اصبح أسطورة.
          </p>
          <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
            {isAuthenticated ? (
              <Link to="/dashboard" className="neon-btn text-lg px-8 py-4 flex items-center gap-2">
                <Crown className="w-5 h-5" />
                اذهب للوحة التحكم
              </Link>
            ) : (
              <Link to="/login" className="neon-btn text-lg px-8 py-4 flex items-center gap-2">
                <Swords className="w-5 h-5" />
                انضم للمعركة
              </Link>
            )}
            <Link to="/feed" className="neon-btn-outline text-lg px-8 py-4 flex items-center gap-2">
              <Newspaper className="w-5 h-5" />
              استكشف
            </Link>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#00FFFF] to-[#00BFFF] rounded-2xl opacity-20 blur-xl pulse-glow" />
          <img
            src="/images/hero-anime.jpg"
            alt="Nexus Kingdom Hero"
            className="relative w-[400px] lg:w-[500px] rounded-2xl border border-[#00FFFF]/30 shadow-2xl"
          />
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 px-6 py-20">
        <h2 className="text-3xl font-black text-center mb-12 neon-text">
          قوة مملكة نيكسوس
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <FeatureCard
            icon={<Newspaper className="w-8 h-8" />}
            title="الخط الإمبراطوري"
            description="شارك منشوراتك مع فصيلك. تفاعل، علّق، وابنِ مجتمعك."
            image="/images/feed-anime.jpg"
          />
          <FeatureCard
            icon={<Camera className="w-8 h-8" />}
            title="القصص ٢٤ ساعة"
            description="انشر لحظاتك مؤقتًا. تختفي تلقائيًا بعد ٢٤ ساعة."
            image="/images/guardian-anime.jpg"
          />
          <FeatureCard
            icon={<MessageCircle className="w-8 h-8" />}
            title="الرسائل الخاصة"
            description="تواصل مباشر مع أعضاء فصيلك. صوت، نص، وصور."
            image="/images/messenger-anime.jpg"
          />
          <FeatureCard
            icon={<Zap className="w-8 h-8" />}
            title="نظام النقاط"
            description="اكسب النقاط، تنافس، واصعد في ترتيب فصيلك."
            image="/images/points-anime.jpg"
          />
          <FeatureCard
            icon={<Shield className="w-8 h-8" />}
            title="فصائل ممالك"
            description="انضم لفصيل، كن ولاءً، وانعزل في عالمك الخاص."
            image="/images/guild-hall.jpg"
          />
          <FeatureCard
            icon={<Swords className="w-8 h-8" />}
            title="نظام الإبلاغ"
            description="أبلغ عن المحتوى المخالف. عدالة رقمية."
            image="/images/report-anime.jpg"
          />
        </div>
      </section>

      {/* Battle Scene Banner */}
      <section className="relative z-10 px-6 py-16">
        <div className="relative max-w-6xl mx-auto rounded-2xl overflow-hidden">
          <img
            src="/images/battle-scene.jpg"
            alt="Battle"
            className="w-full h-[300px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
          <div className="absolute bottom-0 right-0 p-8">
            <h3 className="text-3xl font-black text-white mb-2">
              المعركة تنتظرك
            </h3>
            <p className="text-gray-300 mb-4">
              كل فصيل يحتاج أبطالاً. هل أنت منهم؟
            </p>
            {!isAuthenticated && (
              <Link to="/login" className="neon-btn inline-flex items-center gap-2">
                انضم الآن
                <ChevronLeft className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#00FFFF]/10 px-6 py-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Shield className="w-6 h-6 text-[#00FFFF]" />
          <span className="text-xl font-bold text-[#00FFFF]">مملكة نيكسوس ٢</span>
        </div>
        <p className="text-gray-500 text-sm">
          نظام المجتمع السايبربنك. جميع الحقوق محفوظة.
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  image,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  image: string;
}) {
  return (
    <div className="neon-card overflow-hidden group">
      <div className="h-40 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>
      <div className="p-6">
        <div className="text-[#00FFFF] mb-3">{icon}</div>
        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
