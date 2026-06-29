import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  User,
  Calendar,
  Upload,
  ArrowLeft,
  Check,
  Shield,
} from "lucide-react";

export default function ProfileSetupPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [age, setAge] = useState(user?.age?.toString() || "");
  const [gender, setGender] = useState<"male" | "female">(
    (user?.gender as "male" | "female") || "male"
  );
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [guildId, setGuildId] = useState<number | undefined>(user?.guildId || undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateProfile = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      window.location.href = "/dashboard";
    },
    onError: (err) => {
      setError(err.message);
      setLoading(false);
    },
  });

  const { data: guildsList } = trpc.guild.list.useQuery();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!displayName.trim()) {
      setError("يرجى إدخال الاسم المعروض");
      return;
    }
    if (!age || parseInt(age) < 13) {
      setError("يرجى إدخال عمر صالح (١٣+)");
      return;
    }
    if (!avatar) {
      setError("يرجى رفع صورة شخصية");
      return;
    }
    if (!guildId) {
      setError("يرجى اختيار فصيل");
      return;
    }

    setLoading(true);
    updateProfile.mutate({
      displayName: displayName.trim(),
      age: parseInt(age),
      gender,
      avatar,
      guildId,
    });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg flex items-center justify-center px-4 py-12">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#00FFFF]/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-[#00FFFF] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>العودة</span>
        </button>

        <div className="glass-panel p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center pulse-glow">
              <User className="w-10 h-10 text-black" />
            </div>
            <h1 className="text-3xl font-black text-white mb-2">
              إكمال الملف الشخصي
            </h1>
            <p className="text-gray-400">
              أكمل ملفك للوصول لجميع ميزات مملكة نيكسوس
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-center text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar Upload */}
            <div className="text-center">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-28 h-28 mx-auto rounded-full border-2 border-dashed border-[#00FFFF]/40 hover:border-[#00FFFF] flex items-center justify-center cursor-pointer transition-colors overflow-hidden bg-[#111]"
              >
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="w-8 h-8 text-[#00FFFF]" />
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <p className="text-gray-400 text-xs mt-2">اضغط لرفع صورة شخصية</p>
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-gray-300 text-sm mb-2 font-bold">
                الاسم المعروض
              </label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00FFFF]" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="neon-input pr-10"
                  placeholder="اسمك في المملكة"
                />
              </div>
            </div>

            {/* Age */}
            <div>
              <label className="block text-gray-300 text-sm mb-2 font-bold">
                العمر
              </label>
              <div className="relative">
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00FFFF]" />
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="neon-input pr-10"
                  placeholder="عمرك"
                  min="13"
                  max="120"
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-gray-300 text-sm mb-2 font-bold">
                الجنس
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    gender === "male"
                      ? "border-[#00FFFF] bg-[#00FFFF]/10"
                      : "border-gray-700 hover:border-gray-500"
                  }`}
                >
                  <span className="text-2xl block mb-1">👑</span>
                  <span className="text-white font-bold">ذكر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    gender === "female"
                      ? "border-[#FF69B4] bg-[#FF69B4]/10"
                      : "border-gray-700 hover:border-gray-500"
                  }`}
                >
                  <span className="text-2xl block mb-1">👸</span>
                  <span className="text-white font-bold">أنثى</span>
                </button>
              </div>
            </div>

            {/* Guild Selection */}
            <div>
              <label className="block text-gray-300 text-sm mb-2 font-bold">
                اختر فصيلك
              </label>
              <div className="relative">
                <Shield className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00FFFF]" />
                <select
                  value={guildId || ""}
                  onChange={(e) => setGuildId(Number(e.target.value))}
                  className="neon-input pr-10 appearance-none"
                >
                  <option value="">اختر فصيل...</option>
                  {guildsList?.map((guild) => (
                    <option key={guild.id} value={guild.id}>
                      {guild.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full neon-btn py-4 text-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  حفظ والمتابعة
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
