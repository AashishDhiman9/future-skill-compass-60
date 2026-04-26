import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, CheckCircle2, Loader2, Sparkles, RefreshCcw } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { persistProfileData } from "@/lib/profilePersistence";

interface AIQuestion {
  text: string;
  options: { label: string; scores: Record<string, number> }[];
}

const INVOKE_TIMEOUT_MS = 20000;

const readFunctionErrorMessage = async (error: {
  message: string;
  context?: unknown;
}) => {
  const context = error.context;
  if (context instanceof Response) {
    try {
      const payload = await context.clone().json();
      if (payload && typeof payload === "object" && "error" in payload) {
        const value = (payload as { error?: unknown }).error;
        if (typeof value === "string" && value.trim()) return value;
      }
    } catch {
      try {
        const text = await context.clone().text();
        if (text.trim()) return text;
      } catch {
        // Ignore parse failures and use the default message below.
      }
    }
  }

  if (typeof context === "object" && context && "error" in context) {
    const value = (context as { error?: unknown }).error;
    if (typeof value === "string" && value.trim()) return value;
  }

  return error.message;
};

const invokeWithTimeout = async <T,>(name: string, body: unknown): Promise<T> => {
  const timeout = new Promise<never>((_, reject) => {
    window.setTimeout(() => reject(new Error("The assessment service is taking too long. Please try again.")), INVOKE_TIMEOUT_MS);
  });

  const invoke = supabase.functions.invoke(name, { body }).then(async ({ data, error }) => {
    if (error) {
      const message = await readFunctionErrorMessage(error);
      throw new Error(message);
    }
    return data as T;
  });

  return Promise.race([invoke, timeout]);
};

const Assessment = () => {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useApp();

  const [phase, setPhase] = useState<"loading" | "intro" | "quiz" | "scoring" | "done" | "error">("loading");
  const [questions, setQuestions] = useState<AIQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [completedLocally, setCompletedLocally] = useState(false);

  const generateQuestions = async () => {
    setCompletedLocally(false);
    setPhase("loading");
    setErrorMsg("");
    try {
      const data = await invokeWithTimeout<{ questions: AIQuestion[] }>("assess", {
        mode: "generate",
        interests: profile?.interests ?? [],
        profile: { class: profile?.class, stream: profile?.stream },
      });
      if (!data?.questions?.length) throw new Error("No questions returned");
      setQuestions(data.questions);
      setCurrentQ(0);
      setAnswers([]);
      setSelected(null);
      setPhase("quiz");
    } catch (e: any) {
      console.error(e);
      const msg = e?.message ?? "Couldn't generate the assessment.";
      setErrorMsg(msg);
      setPhase("error");
      toast({ title: "Assessment unavailable", description: msg, variant: "destructive" });
    }
  };

  useEffect(() => {
    if (!profile) return;
    if (completedLocally) {
      setPhase("done");
      return;
    }
    // If the user has already completed the assessment, show the summary/retake screen
    // instead of auto-starting a new assessment.
    if (profile.assessment_complete) {
      setPhase("intro");
    } else {
      generateQuestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.assessment_complete, completedLocally]);

  const handleNext = async () => {
    if (selected === null) return;
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    setSelected(null);

    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
      return;
    }

    // Finished — request recommendation
    setPhase("scoring");
    try {
      const data = await invokeWithTimeout<{ scores: Record<string, number>; recommendation: unknown }>("assess", {
        mode: "recommend",
        interests: profile?.interests ?? [],
        profile: { class: profile?.class, stream: profile?.stream },
        questions,
        answers: newAnswers,
      });
      const { scores, recommendation } = data ?? {};
      if (!recommendation) throw new Error("No recommendation returned");

      persistProfileData(
        { userId: user?.id, email: user?.email },
        {
          skill_scores: scores ?? {},
          recommendations: recommendation as any,
          assessment_complete: true,
        },
      );

      if (user) {
        const { error } = await supabase
          .from("profiles")
          .update({
            skill_scores: scores,
            recommendations: recommendation,
            assessment_complete: true,
            last_assessed_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (error) {
          throw new Error(error.message);
        }
      }
      setCompletedLocally(true);
      setPhase("done");
      await refreshProfile();
    } catch (e: any) {
      console.error(e);
      const msg = e?.message ?? "Couldn't generate recommendations.";
      setErrorMsg(msg);
      setPhase("error");
      toast({ title: "Scoring failed", description: msg, variant: "destructive" });
    }
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setSelected(answers[answers.length - 1]);
      setAnswers(answers.slice(0, -1));
      setCurrentQ(currentQ - 1);
    }
  };

  if (phase === "intro" && profile?.assessment_complete) {
    const rec = profile.recommendations;
    const topSkills = rec?.top_skills ?? [];
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto py-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Assessment Completed
            </h1>
            <p className="text-sm text-muted-foreground">
              You've already completed your AI skill assessment. Review your results or retake it to update your profile.
            </p>
          </div>

          {topSkills.length > 0 && (
            <div className="rounded-2xl border border-border/50 bg-card p-6 mb-6">
              <h3 className="font-display text-lg font-bold text-foreground mb-4">Your Top Skills</h3>
              <div className="space-y-3">
                {topSkills.slice(0, 3).map((s, i) => (
                  <div key={i} className="flex items-start justify-between gap-4 p-3 rounded-xl bg-muted/30">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{s.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{s.reason}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary shrink-0">
                      {s.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/dashboard")}
              className="gradient-btn px-6 py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              View Recommendations <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={generateQuestions}
              className="px-6 py-3 rounded-xl border border-border text-foreground hover:bg-muted/50 transition-colors text-sm flex items-center justify-center gap-2"
            >
              <RefreshCcw className="h-4 w-4" /> Retake Assessment
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "loading") {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto text-center py-20">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4">
            <Loader2 className="h-6 w-6 text-primary animate-spin" />
          </div>
          <h2 className="font-display text-xl font-bold text-foreground mb-1">
            Crafting your assessment…
          </h2>
          <p className="text-sm text-muted-foreground">
            Tailoring questions to {(profile?.interests ?? []).slice(0, 3).join(", ") || "your profile"}.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "scoring") {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto text-center py-20">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4">
            <Sparkles className="h-6 w-6 text-primary animate-pulse" />
          </div>
          <h2 className="font-display text-xl font-bold text-foreground mb-1">
            Analyzing your answers…
          </h2>
          <p className="text-sm text-muted-foreground">Building your personalized skill profile.</p>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "error") {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto text-center py-20">
          <h2 className="font-display text-xl font-bold text-foreground mb-2">Something went wrong</h2>
          <p className="text-sm text-muted-foreground mb-6">{errorMsg}</p>
          <button onClick={generateQuestions} className="gradient-btn px-5 py-2.5 rounded-lg text-sm inline-flex items-center gap-2">
            <RefreshCcw className="h-4 w-4" /> Try again
          </button>
        </div>
      </DashboardLayout>
    );
  }

  if (phase === "done") {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto text-center py-16">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10 text-primary" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">Assessment Complete!</h1>
          <p className="text-muted-foreground mb-8">Your AI-generated recommendations are ready.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate("/dashboard")} className="gradient-btn px-6 py-3 rounded-xl text-sm flex items-center gap-2">
              View Recommendations <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => navigate("/skills")} className="px-6 py-3 rounded-xl border border-border text-foreground hover:bg-muted/50 transition-colors text-sm">
              Explore Skills
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const q = questions[currentQ];
  const progress = ((currentQ + (selected !== null ? 1 : 0)) / questions.length) * 100;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-muted-foreground">
              Question {currentQ + 1} of {questions.length}
            </span>
            <span className="text-xs text-primary">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-primary progress-glow"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="font-display text-xl font-bold text-foreground mb-6">{q.text}</h2>
            <div className="space-y-3">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelected(i)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selected === i
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border/50 text-muted-foreground hover:border-primary/30 hover:bg-muted/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selected === i ? "border-primary" : "border-muted-foreground/30"
                      }`}
                    >
                      {selected === i && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                    </div>
                    <span className="text-sm">{opt.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-8">
          <button
            onClick={handleBack}
            disabled={currentQ === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            onClick={handleNext}
            disabled={selected === null}
            className="gradient-btn px-6 py-2.5 rounded-lg text-sm flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {currentQ + 1 === questions.length ? "Finish" : "Next"} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Assessment;
