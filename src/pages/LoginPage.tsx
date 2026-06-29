import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  User,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isGatekeeper, setIsGatekeeper] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const gatekeeperMutation = trpc.auth.gatekeeper.useMutation({
    onSuccess: (data) => {
      if (data.success && data.token) {
        localStorage.setItem("gatekeeper_token", data.token);
        window.location.href = "/admin-panel";
      } else {
        setError("بيانات Gatekeeper غير صحيحة");
      }
      setLoading(false);
    },
    onError: () => {
      setError("حدث خطأ. حاول مرة أخرى.");
      setLoading(false);
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (isGatekeeper) {
      gatekeeperMutation.mutate({ username, password });
    } else {
      // Standard OAuth redirect
      const kimiAuthUrl = import.meta.env.VITE_KIMI_AUTH_URL;
      const appID = import.meta.env.VITE_APP_ID;
      const redirectUri = `${window.location.origin}/api/oauth/callback`;
      const state = btoa(redirectUri);

      const url = new URL(`${kimiAuthUrl}/api/oauth/authorize`);
      url.searchParams.set("client_id", appID);
      url.searchParams.set("redirect_uri", redirectUri);
      url.searchParams.set("response_type", "code");
      url.searchParams.set("scope", "profile");
      url.searchParams.set("state", state);

      window.location.href = url.toString();
    }
  };

  const toggleGatekeeper = () => {
    setIsGatekeeper(!isGatekeeper);
    setError("");
    setUsername("");
    setPassword("");
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#050505] grid-bg flex items-center justify-center px-4 relative overflow-hidden"
    >
      {/* Neon glow background */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#00FFFF]/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-[#00BFFF]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        {/* Back link */}
        <Link
          to="/"
          className="flex items-center gap-2 text-gray-400 hover:text-[#00FFFF] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </Link>

        {/* Login Card */}
        <div className="glass-panel p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center pulse-glow">
              <Shield className="w-10 h-10 text-black" />
            </div>
            <h1 className="text-3xl font-black text-white mb-2">
              {isGatekeeper ? "Gatekeeper Bot" : "تسجيل الدخول"}
            </h1>
            <p className="text-gray-400">
              {isGatekeeper
                ? "الوصول المباشر للأدمن"
                : "أهلاً بك في مملكة نيكسوس"}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-center text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {isGatekeeper && (
              <>
                <div>
                  <label className="block text-gray-300 text-sm mb-2 font-bold">
                    اسم المستخدم
                  </label>
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00FFFF]" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="neon-input pr-10"
                      placeholder="أدخل اسم المستخدم"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2 font-bold">
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00FFFF]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="neon-input pr-10"
                      placeholder="أدخل كلمة المرور"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#00FFFF]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full neon-btn py-4 text-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isGatekeeper ? (
                    <>
                      <Sparkles className="w-5 h-5" />
                      تفعيل الباب الخلفي
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      تسجيل الدخول عبر كيمي
                    </>
                  )}
                </>
              )}
            </button>
          </form>

          {/* Toggle Gatekeeper */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={toggleGatekeeper}
              className="text-sm text-gray-500 hover:text-[#00FFFF] transition-colors"
            >
              {isGatekeeper
                ? "تسجيل دخول عادي"
                : "وصول Gatekeeper Bot"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-600 text-sm mt-6">
          مملكة نيكسوس ٢ - نظام مجتمع سايبربنك
        </p>
      </div>
    </div>
  );
}
