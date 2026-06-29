import { useState, useRef, useEffect } from "react";
import { Link, useParams } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import {
  Shield,
  ArrowLeft,
  Send,
  Mic,
  MicOff,
  User,
  Circle,
  MessageCircle,
} from "lucide-react";

export default function MessengerPage() {
  const { user } = useAuth();
  const { userId } = useParams();
  const [selectedUser, setSelectedUser] = useState<number | null>(
    userId ? parseInt(userId) : null
  );
  const [messageText, setMessageText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const utils = trpc.useUtils();
  const { data: conversations } = trpc.message.conversations.useQuery();

  const { data: messages } = trpc.message.thread.useQuery(
    { userId: selectedUser! },
    { enabled: !!selectedUser }
  );

  const sendMessage = trpc.message.send.useMutation({
    onSuccess: () => {
      utils.message.thread.invalidate();
      utils.message.conversations.invalidate();
    },
  });

  const markRead = trpc.message.markRead.useMutation();

  useEffect(() => {
    if (selectedUser) {
      markRead.mutate({ senderId: selectedUser });
    }
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!messageText.trim() || !selectedUser) return;
    sendMessage.mutate({ receiverId: selectedUser, content: messageText });
    setMessageText("");
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          const audioUrl = reader.result as string;
          if (selectedUser) {
            sendMessage.mutate({ receiverId: selectedUser, audioUrl });
          }
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch {
      alert("لا يمكن الوصول للميكروفون");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505] flex">
      {/* Sidebar - Conversations */}
      <aside className="w-full md:w-80 border-l border-[#00FFFF]/10 bg-[#0a0a0a] flex flex-col">
        <div className="p-4 border-b border-[#00FFFF]/10 flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-[#00FFFF]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#00FFFF]" />
            <span className="text-lg font-bold text-white">الرسائل</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations?.length === 0 ? (
            <div className="text-center py-12">
              <User className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500">لا توجد محادثات</p>
            </div>
          ) : (
            conversations?.map((conv: any) => {
              const otherId =
                conv.senderId === user?.id ? conv.receiverId : conv.senderId;
              return (
                <button
                  key={`${conv.id}-${otherId}`}
                  onClick={() => setSelectedUser(otherId)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-white/5 transition-colors border-b border-[#00FFFF]/5 ${
                    selectedUser === otherId ? "bg-[#00FFFF]/5 border-r-2 border-r-[#00FFFF]" : ""
                  }`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black font-bold text-sm">
                      {conv.senderAvatar ? (
                        <img src={conv.senderAvatar} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        conv.senderName?.[0] || "?"
                      )}
                    </div>
                    {!conv.isRead && conv.senderId !== user?.id && (
                      <div className="absolute -top-1 -left-1 w-4 h-4 bg-[#00FFFF] rounded-full border-2 border-[#0a0a0a]" />
                    )}
                  </div>
                  <div className="flex-1 text-right min-w-0">
                    <p className="text-white font-bold text-sm truncate">
                      {conv.senderName}
                    </p>
                    <p className="text-gray-500 text-xs truncate">
                      {conv.content || "رسالة صوتية"}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Chat Area */}
      <main className="flex-1 hidden md:flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-[#00FFFF]/10 bg-[#0a0a0a] flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00FFFF] to-[#00BFFF] flex items-center justify-center text-black font-bold text-sm">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-white font-bold">
                  {messages?.find((m: any) => m.senderId === selectedUser || m.receiverId === selectedUser)
                    ?.senderName || "المستخدم"}
                </p>
                <div className="flex items-center gap-1 text-green-400 text-xs">
                  <Circle className="w-2 h-2 fill-current" />
                  <span>متصل</span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#050505]">
              {messages?.map((msg: any) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMe ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                        isMe
                          ? "bg-gradient-to-r from-[#00FFFF] to-[#00BFFF] text-black rounded-br-sm"
                          : "bg-[#1a1a1a] text-white border border-[#00FFFF]/10 rounded-bl-sm"
                      }`}
                    >
                      {msg.content && <p className="text-sm">{msg.content}</p>}
                      {msg.audioUrl && (
                        <audio controls className="max-w-full mt-1">
                          <source src={msg.audioUrl} type="audio/webm" />
                        </audio>
                      )}
                      {msg.imageUrl && (
                        <img
                          src={msg.imageUrl}
                          alt=""
                          className="mt-2 rounded-lg max-w-full max-h-48 object-cover"
                        />
                      )}
                      <p
                        className={`text-xs mt-1 ${
                          isMe ? "text-black/50" : "text-gray-500"
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString("ar-SA", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-[#00FFFF]/10 bg-[#0a0a0a]">
              {isRecording ? (
                <div className="flex items-center justify-between bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-red-400 font-bold">
                      جاري التسجيل... {formatTime(recordingTime)}
                    </span>
                  </div>
                  <button
                    onClick={stopRecording}
                    className="p-2 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
                  >
                    <MicOff className="w-5 h-5 text-white" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={startRecording}
                    className="p-3 rounded-xl text-[#00FFFF] hover:bg-[#00FFFF]/10 transition-colors"
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    className="neon-input flex-1"
                    placeholder="اكتب رسالة..."
                  />
                  <button
                    onClick={handleSend}
                    disabled={!messageText.trim()}
                    className="neon-btn p-3 disabled:opacity-50"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">اختر محادثة لبدء التواصل</p>
            </div>
          </div>
        )}
      </main>

      {/* Mobile: Select a conversation */}
      <div className="md:hidden flex-1 flex items-center justify-center">
        {selectedUser ? (
          <div className="text-center">
            <p className="text-gray-400">يرجى استخدام نسخة سطح المكتب للمحادثات</p>
          </div>
        ) : (
          <div className="text-center">
            <User className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500">اختر محادثة</p>
          </div>
        )}
      </div>
    </div>
  );
}


