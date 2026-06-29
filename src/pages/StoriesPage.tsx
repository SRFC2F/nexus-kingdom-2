import { useState, useRef } from "react";
import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  ArrowLeft,
  Plus,
  X,
  Clock,
  Camera,
} from "lucide-react";

export default function StoriesPage() {
  const { user } = useAuth();
  const [showCreate, setShowCreate] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [viewingStory, setViewingStory] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();
  const guildId = user?.guildId;

  const { data: stories, isLoading } = trpc.story.list.useQuery(
    guildId ? { guildId } : undefined
  );

  const createStory = trpc.story.create.useMutation({
    onSuccess: () => {
      utils.story.list.invalidate();
      setShowCreate(false);
      setSelectedMedia(null);
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedMedia(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCreateStory = () => {
    if (!selectedMedia || !guildId) return;
    createStory.mutate({ media: selectedMedia, mediaType: "image", guildId });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg">
      {/* Header */}
      <header className="border-b border-[#00FFFF]/10 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-[#00FFFF]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Camera className="w-6 h-6 text-[#00FFFF]" />
            <span className="text-xl font-black text-white">القصص</span>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-4 border-[#00FFFF] border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : stories?.length === 0 ? (
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">لا توجد قصص</p>
            <p className="text-gray-600 text-sm mb-4">كن الأول وانشر قصتك!</p>
            <button onClick={() => setShowCreate(true)} className="neon-btn">
              <Plus className="w-4 h-4 inline ml-2" />
              قصة جديدة
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {stories?.map((story) => (
              <div
                key={story.id}
                onClick={() => setViewingStory(story)}
                className="relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer border-2 border-[#00FFFF]/30 hover:border-[#00FFFF] transition-all group"
              >
                <img
                  src={story.media}
                  alt="Story"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute top-3 right-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black text-xs font-bold border-2 border-[#050505]">
                    {story.avatar ? (
                      <img src={story.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      story.username?.[0] || "?"
                    )}
                  </div>
                </div>
                <div className="absolute bottom-3 left-0 right-0 px-3">
                  <p className="text-white text-xs font-bold truncate">
                    {story.username}
                  </p>
                  <div className="flex items-center gap-1 text-[#00FFFF] text-xs mt-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      {Math.max(
                        0,
                        24 -
                          Math.floor(
                            (Date.now() - new Date(story.createdAt).getTime()) /
                              (1000 * 60 * 60)
                          )
                      )}{" "}
                      ساعة
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Story Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 px-4">
          <div className="glass-panel p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">قصة جديدة</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            {!selectedMedia ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#00FFFF]/30 hover:border-[#00FFFF] rounded-2xl p-12 text-center cursor-pointer transition-colors"
              >
                <Camera className="w-12 h-12 text-[#00FFFF] mx-auto mb-4" />
                <p className="text-white font-bold mb-2">اضغط لاختيار صورة</p>
                <p className="text-gray-500 text-sm">تختفي بعد ٢٤ ساعة</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            ) : (
              <div>
                <div className="rounded-xl overflow-hidden mb-4">
                  <img src={selectedMedia} alt="Preview" className="w-full max-h-80 object-cover" />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedMedia(null)}
                    className="flex-1 neon-btn-outline py-3"
                  >
                    تغيير
                  </button>
                  <button
                    onClick={handleCreateStory}
                    disabled={createStory.isPending}
                    className="flex-1 neon-btn py-3 disabled:opacity-50"
                  >
                    {createStory.isPending ? "جاري النشر..." : "نشر"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View Story Modal */}
      {viewingStory && (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50">
          <button
            onClick={() => setViewingStory(null)}
            className="absolute top-4 right-4 p-2 bg-black/50 rounded-full text-white hover:bg-black/80 z-10"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-md w-full mx-4">
            <div className="relative rounded-2xl overflow-hidden">
              <img
                src={viewingStory.media}
                alt="Story"
                className="w-full max-h-[80vh] object-contain"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black text-sm font-bold">
                    {viewingStory.avatar ? (
                      <img src={viewingStory.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      viewingStory.username?.[0] || "?"
                    )}
                  </div>
                  <div>
                    <p className="text-white font-bold">{viewingStory.username}</p>
                    <p className="text-[#00FFFF] text-xs">
                      {new Date(viewingStory.createdAt).toLocaleString("ar-SA")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
