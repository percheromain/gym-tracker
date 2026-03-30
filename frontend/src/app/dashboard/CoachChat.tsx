"use client";
import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Mic, MicOff, Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

export default function CoachChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Send message to coach API
  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMsg = { role: "user", content: text.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.trim(),
          history: messages.slice(-10),
        }),
      });

      if (!res.ok) throw new Error("Erreur serveur");
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages([
        ...newMessages,
        { role: "assistant", content: "❌ Désolé, une erreur s'est produite. Réessaie !" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Speech-to-text via Web Speech API
  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("La reconnaissance vocale n'est pas supportée par votre navigateur. Utilisez Chrome ou Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "fr-FR";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
      // Auto-send after voice input
      sendMessage(transcript);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };



  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-[#F10086] to-[#6B0AC9] flex items-center justify-center shadow-[0_0_30px_rgba(241,0,134,0.4)] hover:shadow-[0_0_40px_rgba(241,0,134,0.6)] hover:scale-110 transition-all duration-300"
          title="Parler au Coach IA"
        >
          <MessageCircle className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Chat Panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[400px] h-[560px] rounded-2xl border border-[#F10086]/30 bg-[#0D0D1A]/95 backdrop-blur-xl shadow-[0_0_60px_rgba(241,0,134,0.15)] flex flex-col overflow-hidden"
          style={{ animation: "fadeInUp 0.3s ease-out" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-gradient-to-r from-[#F10086]/10 to-[#6B0AC9]/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F10086] to-[#6B0AC9] flex items-center justify-center shadow-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Coach Mistral IA</p>
                <p className="text-[10px] text-[#F10086] uppercase tracking-widest font-semibold">
                  En ligne • RAG + Voxtral
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 coach-chat-scroll">
            {messages.length === 0 && !loading && (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#F10086]/20 to-[#6B0AC9]/20 flex items-center justify-center">
                  <Bot className="w-8 h-8 text-[#F10086]" />
                </div>
                <p className="text-white/80 text-sm font-medium">Salut ! 💪</p>
                <p className="text-white/40 text-xs mt-1 max-w-[250px] mx-auto">
                  Je suis ton coach IA. Pose-moi tes questions sur l'entraînement, la nutrition ou la récupération !
                </p>
                <div className="flex flex-col gap-2 mt-4">
                  {["Quel programme pour prendre du muscle ?", "Comment améliorer mon squat ?", "Conseils nutrition post-entraînement"].map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="text-xs px-3 py-2 rounded-lg border border-[#F10086]/20 bg-[#F10086]/5 text-white/60 hover:text-white hover:bg-[#F10086]/10 hover:border-[#F10086]/40 transition-all text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F10086] to-[#6B0AC9] flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-gradient-to-br from-[#F10086] to-[#6B0AC9] text-white rounded-br-md"
                    : "bg-white/5 border border-white/10 text-white/90 rounded-bl-md"
                }`}>
                  {msg.role === "assistant" ? (
                    <div className="prose prose-invert prose-sm max-w-none [&>p]:m-0 [&>ul]:my-1 [&>ol]:my-1">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="m-0">{msg.content}</p>
                  )}

                </div>
                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="w-4 h-4 text-white/60" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F10086] to-[#6B0AC9] flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white animate-pulse" />
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 bg-[#F10086] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 bg-[#F10086] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 bg-[#F10086] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div className="px-3 py-3 border-t border-white/10 bg-black/20">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleRecording}
                className={`p-2.5 rounded-xl transition-all flex-shrink-0 ${
                  isRecording
                    ? "bg-[#F10086] text-white shadow-[0_0_20px_rgba(241,0,134,0.5)]"
                    : "bg-white/5 text-white/40 hover:text-white hover:bg-white/10"
                }`}
                style={isRecording ? { animation: "pulse-ring 1.5s infinite" } : {}}
                title={isRecording ? "Arrêter l'enregistrement" : "Parler au coach"}
              >
                {isRecording ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isRecording ? "🎙️ J'écoute..." : "Écris ton message..."}
                disabled={isRecording || loading}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#F10086]/50 focus:bg-white/[0.07] transition-all disabled:opacity-40"
              />

              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl bg-gradient-to-br from-[#F10086] to-[#6B0AC9] text-white disabled:opacity-30 hover:shadow-[0_0_15px_rgba(241,0,134,0.4)] transition-all flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animation keyframes */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </>
  );
}
