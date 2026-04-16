import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Bot, User } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

interface Message {
  role: "user" | "bot";
  text: string;
}

const botResponses = [
  "Based on your skill profile, I'd recommend focusing on building projects to solidify your learning. Hands-on experience is key!",
  "Great question! For your career goals, I suggest starting with the beginner roadmap and completing at least 2 projects before moving to intermediate level.",
  "The job market for that skill is growing at 25% annually. You're on the right track! Keep building your portfolio.",
  "I'd recommend spending 1-2 hours daily on focused practice. Consistency beats intensity for skill development.",
  "That's a popular career path! The key skills you'll need are covered in your roadmap. Check the resources section for curated courses.",
  "Consider joining online communities and contributing to open source projects. Networking is just as important as technical skills.",
];

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Hi! I'm your AI skill advisor. Ask me anything about your skills, career paths, or learning roadmap. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = () => {
    if (!input.trim()) return;
    const userMsg: Message = { role: "user", text: input.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setTimeout(() => {
      const resp = botResponses[Math.floor(Math.random() * botResponses.length)];
      setMessages((m) => [...m, { role: "bot", text: resp }]);
    }, 800);
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
        <h1 className="font-display text-2xl font-bold text-foreground mb-4">AI Skill Advisor</h1>

        <div className="flex-1 glass-card p-4 overflow-y-auto space-y-4 mb-4">
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === "bot" ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"}`}>
                {m.role === "bot" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>
              <div className={`max-w-[80%] p-3 rounded-xl text-sm ${m.role === "bot" ? "bg-muted/50 text-foreground" : "bg-primary/10 text-foreground"}`}>
                {m.text}
              </div>
            </motion.div>
          ))}
          <div ref={endRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-3">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about skills, careers, or learning..."
            className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50" />
          <button type="submit" className="gradient-btn px-4 py-3 rounded-xl"><Send className="h-4 w-4" /></button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Chat;
