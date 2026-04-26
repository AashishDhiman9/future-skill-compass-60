import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Bot, User, Loader2, Sparkles, Trash2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { generateAIPrompt, getUserContext } from "@/lib/aiAdvisor";
import { supabase } from "@/integrations/supabase/client";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
const QUICK_SUGGESTIONS = [
  {
    label: "What skill should I learn next?",
    prompt: "Based on my profile, what skill should I learn next? Keep it short and explain why in a few bullet points.",
  },
  {
    label: "Improve my roadmap",
    prompt: "Improve my roadmap based on my current progress. Keep it concise and give me the next 2-3 steps only.",
  },
  {
    label: "Career suggestions",
    prompt: "Give me 3 career suggestions based on my interests and skills. Use short bullets and include why each fits me.",
  },
];

const Chat = () => {
  const { user, profile, assessmentScores, completedSkills, goal, authLoading } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    let isMounted = true;

    const loadMessages = async () => {
      if (authLoading) return;
      if (!user) {
        if (isMounted) {
          setMessages([]);
          setIsHistoryLoading(false);
        }
        return;
      }

      setIsHistoryLoading(true);
      const { data, error } = await supabase
        .from("messages")
        .select("role, content")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error(error);
        toast({
          title: "Could not load chat",
          description: "Your previous messages could not be restored.",
          variant: "destructive",
        });
        setMessages([]);
      } else {
        setMessages(
          (data ?? []).map((message) => ({
            role: message.role === "ai" ? "assistant" : "user",
            content: message.content,
          })),
        );
      }

      setIsHistoryLoading(false);
    };

    loadMessages();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  const currentUserData = getUserContext({
    profile:
      profile
        ? {
            ...profile,
            skill_scores: profile.skill_scores,
            recommendations: profile.recommendations,
            assessment_complete: profile.assessment_complete,
          }
        : null,
    assessmentScores,
    completedSkills,
    goal,
  });

  const saveMessage = async (role: "user" | "assistant", content: string) => {
    if (!user || !content.trim()) return;

    const { error } = await supabase.from("messages").insert([
      {
        user_id: user.id,
        role: role === "assistant" ? "ai" : "user",
        content,
      },
    ]);

    if (error) {
      console.error("Failed to save message:", error);
    }
  };

  const clearChat = async () => {
    if (!user) {
      setMessages([]);
      return;
    }

    const { error } = await supabase
      .from("messages")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      console.error(error);
      toast({
        title: "Could not clear chat",
        description: "Please try again.",
        variant: "destructive",
      });
      return;
    }

    setMessages([]);
  };

  const send = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;

    const userMsg: Message = { role: "user", content: text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!overrideText) setInput("");
    setIsLoading(true);
    await saveMessage("user", text);

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          userContextPrompt: generateAIPrompt(currentUserData, text),
        }),
      });

      if (!resp.ok) {
        if (resp.status === 429) {
          toast({ title: "Slow down", description: "Rate limit exceeded. Please try again shortly.", variant: "destructive" });
        } else if (resp.status === 402) {
          toast({ title: "Out of credits", description: "The AI service is currently unavailable for this project.", variant: "destructive" });
        } else {
          toast({ title: "Error", description: "Failed to reach AI. Please try again.", variant: "destructive" });
        }
        setIsLoading(false);
        return;
      }
      if (!resp.body) throw new Error("No stream body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let assistantContent = "";
      let assistantStarted = false;
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }
          try {
            const parsed = JSON.parse(jsonStr);
            const delta = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (delta) {
              assistantContent += delta;
              if (!assistantStarted) {
                assistantStarted = true;
                setMessages((prev) => [...prev, { role: "assistant", content: assistantContent }]);
              } else {
                setMessages((prev) =>
                  prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m))
                );
              }
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      if (assistantContent.trim()) {
        await saveMessage("assistant", assistantContent);
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
        <div className="mb-4">
          <div className="flex items-center justify-between gap-4 mb-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h1 className="font-display text-2xl font-bold text-foreground">Personalized AI Advisor</h1>
            </div>
            <button
              type="button"
              onClick={clearChat}
              disabled={isLoading || isHistoryLoading || messages.length === 0}
              className="px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors disabled:opacity-40"
            >
              <span className="inline-flex items-center gap-2">
                <Trash2 className="h-4 w-4" /> Clear chat
              </span>
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            {authLoading || isHistoryLoading
              ? "Loading your profile data and chat history..."
              : currentUserData
                ? "Using your profile data for personalized guidance."
                : "Using general guidance until your profile data is available."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {QUICK_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion.label}
              type="button"
              onClick={() => send(suggestion.prompt)}
              disabled={isLoading || authLoading || isHistoryLoading}
              className="px-3 py-2 rounded-full border border-border bg-muted/30 text-sm text-foreground hover:bg-muted/50 transition-colors disabled:opacity-50"
            >
              {suggestion.label}
            </button>
          ))}
        </div>

        <div className="flex-1 glass-card p-4 overflow-y-auto space-y-4 mb-4">
          {isHistoryLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10 text-primary">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-muted/50 p-3 rounded-xl text-sm text-muted-foreground flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin" /> Loading chat...
              </div>
            </div>
          )}
          {!isHistoryLoading && messages.length === 0 && (
            <div className="text-sm text-muted-foreground">
              No messages yet. Start the conversation and your chat history will be saved automatically.
            </div>
          )}
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  m.role === "assistant" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"
                }`}
              >
                {m.role === "assistant" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>
              <div
                className={`max-w-[80%] p-3 rounded-xl text-sm ${
                  m.role === "assistant" ? "bg-muted/50 text-foreground" : "bg-primary/10 text-foreground"
                }`}
              >
                <div className="chat-message prose prose-sm prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-headings:my-2">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10 text-primary">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-muted/50 p-3 rounded-xl text-sm text-muted-foreground flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin" /> Thinking...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading || isHistoryLoading}
            placeholder="Ask about skills, careers, or learning..."
            className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || isHistoryLoading || !input.trim()}
            className="gradient-btn px-4 py-3 rounded-xl disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Chat;
