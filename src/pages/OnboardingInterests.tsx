import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles, Code2, Brain, Palette, Briefcase, LineChart, MessagesSquare,
  Bot, Camera, Music, Microscope, Globe, Loader2, Check, Plus
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/context/AppContext";
import { toast } from "@/hooks/use-toast";
import { clearOnboardingPending, hasOnboardingPending, redirectUser, shouldShowOnboarding } from "@/lib/authFlow";
import { persistProfileData } from "@/lib/profilePersistence";

const INTERESTS = [
  { id: "coding", label: "Coding", icon: Code2, color: "from-blue-500/20 to-cyan-500/20" },
  { id: "ai", label: "AI & ML", icon: Brain, color: "from-purple-500/20 to-pink-500/20" },
  { id: "design", label: "Design", icon: Palette, color: "from-pink-500/20 to-rose-500/20" },
  { id: "business", label: "Business", icon: Briefcase, color: "from-amber-500/20 to-orange-500/20" },
  { id: "finance", label: "Finance", icon: LineChart, color: "from-emerald-500/20 to-green-500/20" },
  { id: "communication", label: "Communication", icon: MessagesSquare, color: "from-sky-500/20 to-blue-500/20" },
  { id: "robotics", label: "Robotics", icon: Bot, color: "from-slate-500/20 to-zinc-500/20" },
  { id: "media", label: "Media & Content", icon: Camera, color: "from-fuchsia-500/20 to-purple-500/20" },
  { id: "music", label: "Music & Arts", icon: Music, color: "from-violet-500/20 to-indigo-500/20" },
  { id: "science", label: "Science", icon: Microscope, color: "from-teal-500/20 to-cyan-500/20" },
  { id: "languages", label: "Languages", icon: Globe, color: "from-orange-500/20 to-red-500/20" },
];

const OnboardingInterests = () => {
  const navigate = useNavigate();
  const { user, profile, authLoading, refreshProfile } = useApp();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [other, setOther] = useState("");
  const [showOther, setShowOther] = useState(false);
  const [saving, setSaving] = useState(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!authLoading && !user) navigate("/auth", { replace: true });
  }, [user, authLoading, navigate]);

  // Skip onboarding if this authenticated user no longer needs it
  useEffect(() => {
    const pendingOnboarding = hasOnboardingPending(user?.id);
    if (profile && !shouldShowOnboarding(profile, pendingOnboarding)) {
      navigate(redirectUser(profile, pendingOnboarding), { replace: true });
    }
  }, [user, profile, navigate]);

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const totalSelected = useMemo(
    () => selected.size + (showOther && other.trim() ? 1 : 0),
    [selected, showOther, other]
  );

  const handleContinue = async () => {
    if (!user) return;
    if (totalSelected < 1) {
      toast({ title: "Pick at least one", description: "Select one or more interests to continue.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const labels = Array.from(selected).map((id) => INTERESTS.find((i) => i.id === id)?.label ?? id);
    if (showOther && other.trim()) labels.push(other.trim().slice(0, 60));

    persistProfileData(
      { userId: user.id, email: user.email },
      { interests: labels, onboarding_complete: true },
    );

    const { error } = await supabase
      .from("profiles")
      .update({ interests: labels, onboarding_complete: true })
      .eq("user_id", user.id);

    setSaving(false);
    if (error) {
      toast({ title: "Couldn't save", description: error.message, variant: "destructive" });
      return;
    }
    clearOnboardingPending(user.id);
    await refreshProfile();
    toast({ title: "All set!", description: "Building your personalized path…" });
    navigate(redirectUser({ ...profile, interests: labels, onboarding_complete: true }, false), { replace: true });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden p-6 py-12">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
            <Sparkles className="h-3.5 w-3.5" /> Step 2 of 2
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            What sparks your curiosity?
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Pick everything that interests you. We'll use this to tailor your assessment, skill recommendations, and learning roadmap.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-6"
        >
          {INTERESTS.map((it, i) => {
            const isOn = selected.has(it.id);
            const Icon = it.icon;
            return (
              <motion.button
                key={it.id}
                onClick={() => toggle(it.id)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.03 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className={`relative group rounded-2xl p-4 border text-left transition-all ${
                  isOn
                    ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${it.color} opacity-0 ${isOn ? "opacity-100" : "group-hover:opacity-50"} transition-opacity pointer-events-none`} />
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <Icon className={`h-5 w-5 ${isOn ? "text-primary" : "text-muted-foreground"}`} />
                    {isOn && (
                      <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                  <div className={`text-sm font-medium ${isOn ? "text-foreground" : "text-foreground/80"}`}>
                    {it.label}
                  </div>
                </div>
              </motion.button>
            );
          })}

          {/* Other tile */}
          <motion.button
            onClick={() => setShowOther((v) => !v)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className={`relative rounded-2xl p-4 border-2 border-dashed text-left transition-all ${
              showOther ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
            }`}
          >
            <Plus className={`h-5 w-5 mb-3 ${showOther ? "text-primary" : "text-muted-foreground"}`} />
            <div className="text-sm font-medium text-foreground/80">Other</div>
          </motion.button>
        </motion.div>

        {showOther && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-6">
            <input
              type="text"
              value={other}
              onChange={(e) => setOther(e.target.value)}
              maxLength={60}
              placeholder="Tell us what else interests you…"
              className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20"
            />
          </motion.div>
        )}

        <div className="flex items-center justify-between gap-4 sticky bottom-4">
          <span className="text-sm text-muted-foreground">
            {totalSelected} selected
          </span>
          <button
            onClick={handleContinue}
            disabled={saving || totalSelected < 1}
            className="gradient-btn px-6 py-3 rounded-lg text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Continue to dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingInterests;
