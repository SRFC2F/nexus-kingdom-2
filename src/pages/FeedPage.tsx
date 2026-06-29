import { useState, useRef } from "react";
import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  Shield,
  Send,
  Image,
  Heart,
  MessageCircle,
  Flag,
  ArrowLeft,
  MoreVertical,
  Trash2,
} from "lucide-react";

export default function FeedPage() {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [showComments, setShowComments] = useState<Record<number, boolean>>({});
  const [reportModal, setReportModal] = useState<{
    type: "post" | "comment";
    id: number;
    targetId: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const guildId = user?.guildId;

  const { data: posts, isLoading } = trpc.post.list.useQuery(
    guildId ? { guildId } : undefined
  );

  const createPost = trpc.post.create.useMutation({
    onSuccess: () => {
      utils.post.list.invalidate();
      setContent("");
      setSelectedImage(null);
    },
  });

  const deletePost = trpc.post.delete.useMutation({
    onSuccess: () => utils.post.list.invalidate(),
  });

  const createComment = trpc.comment.create.useMutation({
    onSuccess: () => {
      utils.comment.list.invalidate();
    },
  });
  trpc.comment.delete.useMutation({
    onSuccess: () => utils.comment.list.invalidate(),
  });

  const createReport = trpc.report.create.useMutation({
    onSuccess: () => {
      setReportModal(null);
      alert("تم الإبلاغ بنجاح");
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !guildId) return;
    createPost.mutate({ content, image: selectedImage || undefined, guildId });
  };

  const handleComment = (postId: number) => {
    const text = commentInputs[postId];
    if (!text?.trim()) return;
    createComment.mutate({ postId, content: text });
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  const handleReport = (reason: string) => {
    if (!reportModal) return;
    createReport.mutate({
      targetId: reportModal.targetId,
      targetType: reportModal.type,
      targetContentId: reportModal.id,
      reason,
    });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] grid-bg">
      {/* Header */}
      <header className="border-b border-[#00FFFF]/10 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-[#00FFFF]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-[#00FFFF]" />
            <span className="text-xl font-black text-white">الخط الإمبراطوري</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black font-bold text-sm">
            {user?.displayName?.[0] || "?"}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Create Post */}
        <div className="glass-panel p-4 mb-6">
          <form onSubmit={handleSubmitPost}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="neon-input resize-none h-24 mb-3"
              placeholder="ماذا يدور في ذهنك، محارب؟"
            />
            {selectedImage && (
              <div className="relative mb-3 rounded-lg overflow-hidden">
                <img src={selectedImage} alt="Selected" className="w-full max-h-60 object-cover" />
                <button
                  type="button"
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-2 left-2 p-1 bg-red-500 rounded-full"
                >
                  <Trash2 className="w-4 h-4 text-white" />
                </button>
              </div>
            )}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 text-[#00FFFF] hover:text-[#00BFFF] transition-colors"
              >
                <Image className="w-5 h-5" />
                <span className="text-sm">صورة</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="submit"
                disabled={!content.trim() || createPost.isPending}
                className="neon-btn px-6 py-2 text-sm disabled:opacity-50 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                نشر
              </button>
            </div>
          </form>
        </div>

        {/* Posts Feed */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-4 border-[#00FFFF] border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : posts?.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">لا توجد منشورات بعد</p>
            <p className="text-gray-600 text-sm">كن الأول وانشر شيئاً!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts?.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={user?.id}
                commentInputs={commentInputs}
                setCommentInputs={setCommentInputs}
                showComments={showComments}
                setShowComments={setShowComments}
                onDelete={() => deletePost.mutate({ id: post.id })}
                onReport={() =>
                  setReportModal({
                    type: "post",
                    id: post.id,
                    targetId: post.userId,
                  })
                }
                onComment={handleComment}
              />
            ))}
          </div>
        )}
      </main>

      {/* Report Modal */}
      {reportModal && (
        <ReportModal
          onClose={() => setReportModal(null)}
          onSubmit={handleReport}
        />
      )}
    </div>
  );
}

function PostCard({
  post,
  currentUserId,
  commentInputs,
  setCommentInputs,
  showComments,
  setShowComments,
  onDelete,
  onReport,
  onComment,
}: {
  post: any;
  currentUserId?: number;
  commentInputs: Record<number, string>;
  setCommentInputs: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  showComments: Record<number, boolean>;
  setShowComments: React.Dispatch<React.SetStateAction<Record<number, boolean>>>;
  onDelete: () => void;
  onReport: () => void;
  onComment: (postId: number) => void;
}) {
  const utils = trpc.useUtils();
  const { data: comments } = trpc.comment.list.useQuery(
    { postId: post.id },
    { enabled: showComments[post.id] }
  );
  const deleteCommentMut = trpc.comment.delete.useMutation({
    onSuccess: () => utils.comment.list.invalidate(),
  });

  return (
    <div className="glass-panel p-4">
      {/* Post Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black font-bold text-sm">
            {post.avatar ? (
              <img src={post.avatar} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              post.displayName?.[0] || post.username?.[0] || "?"
            )}
          </div>
          <div>
            <p className="text-white font-bold text-sm">{post.displayName || post.username}</p>
            <p className="text-gray-500 text-xs">
              {new Date(post.createdAt).toLocaleDateString("ar-SA")}
            </p>
          </div>
        </div>
        <div className="relative group">
          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </button>
          <div className="absolute left-0 top-full mt-1 bg-[#0a0a0a] border border-[#00FFFF]/20 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 min-w-[120px]">
            <button
              onClick={onReport}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:text-[#00FFFF] hover:bg-white/5"
            >
              <Flag className="w-4 h-4" />
              إبلاغ
            </button>
            {currentUserId === post.userId && (
              <button
                onClick={onDelete}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:text-red-400 hover:bg-white/5"
              >
                <Trash2 className="w-4 h-4" />
                حذف
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Post Content */}
      <p className="text-white mb-3 leading-relaxed">{post.content}</p>
      {post.image && (
        <div className="rounded-lg overflow-hidden mb-3">
          <img src={post.image} alt="Post" className="w-full max-h-96 object-cover" />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 pt-3 border-t border-[#00FFFF]/10">
        <button className="flex items-center gap-1 text-gray-400 hover:text-[#00FFFF] transition-colors">
          <Heart className="w-4 h-4" />
          <span className="text-sm">إعجاب</span>
        </button>
        <button
          onClick={() =>
            setShowComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
          }
          className="flex items-center gap-1 text-gray-400 hover:text-[#00FFFF] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="text-sm">تعليق</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments[post.id] && (
        <div className="mt-4 pt-4 border-t border-[#00FFFF]/10">
          <div className="space-y-3 mb-4">
            {comments?.map((comment: any) => (
              <div key={comment.id} className="flex items-start gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black text-xs font-bold flex-shrink-0">
                  {comment.avatar ? (
                    <img src={comment.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    comment.displayName?.[0] || "?"
                  )}
                </div>
                <div className="flex-1 bg-[#111] rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[#00FFFF] text-xs font-bold">
                      {comment.displayName || comment.username}
                    </p>
                    {currentUserId === comment.userId && (
                      <button
                        onClick={() => deleteCommentMut.mutate({ id: comment.id })}
                        className="text-gray-600 hover:text-red-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm">{comment.content}</p>
                  {comment.image && (
                    <img src={comment.image} alt="" className="mt-2 rounded-lg max-h-40 object-cover" />
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={commentInputs[post.id] || ""}
              onChange={(e) =>
                setCommentInputs((prev) => ({
                  ...prev,
                  [post.id]: e.target.value,
                }))
              }
              onKeyDown={(e) => e.key === "Enter" && onComment(post.id)}
              className="neon-input flex-1 text-sm py-2"
              placeholder="اكتب تعليق..."
            />
            <button
              onClick={() => onComment(post.id)}
              className="neon-btn p-2"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ReportModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const reasons = ["محتوى مسيء", "تحرش", "بريد عشوائي", "محتوى مضلل", "آخر"];

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
      <div className="glass-panel p-6 max-w-md w-full">
        <h3 className="text-xl font-bold text-white mb-4">إبلاغ عن محتوى</h3>
        <p className="text-gray-400 text-sm mb-4">اختر سبب الإبلاغ:</p>
        <div className="space-y-2 mb-4">
          {reasons.map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`w-full p-3 rounded-lg text-right transition-all ${
                reason === r
                  ? "bg-[#00FFFF]/10 border border-[#00FFFF] text-[#00FFFF]"
                  : "bg-[#111] border border-gray-800 text-gray-300 hover:border-gray-600"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="flex-1 neon-btn-outline py-3">
            إلغاء
          </button>
          <button
            onClick={() => reason && onSubmit(reason)}
            disabled={!reason}
            className="flex-1 neon-btn py-3 disabled:opacity-50"
          >
            إرسال
          </button>
        </div>
      </div>
    </div>
  );
}
