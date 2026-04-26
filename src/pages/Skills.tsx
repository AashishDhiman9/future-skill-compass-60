import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { skillCategories } from "@/data/skillsData";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const Skills = () => {
  const { profile } = useApp();
  const navigate = useNavigate();

  const isComplete = !!profile?.assessment_complete;
  const scores = profile?.skill_scores ?? {};
  const recTopSkills = profile?.recommendations?.top_skills ?? [];

  const sorted = Object.entries(scores).sort(([, a], [, b]) => (b as number) - (a as number));
  const maxScore = sorted.length > 0 ? (sorted[0][1] as number) : 1;

  const getPriority = (score: number) => {
    const pct = score / maxScore;
    if (pct >= 0.7) return { label: "High", cls: "bg-neon-green/10 text-neon-green" };
    if (pct >= 0.4) return { label: "Medium", cls: "bg-primary/10 text-primary" };
    return { label: "Low", cls: "bg-muted text-muted-foreground" };
  };

  if (!isComplete) {
    return (
      <DashboardLayout>
        <div className="max-w-lg mx-auto text-center py-16">
          <h1 className="font-display text-2xl font-bold text-foreground mb-3">Complete Assessment First</h1>
          <p className="text-muted-foreground mb-6">Take the skill assessment to see your personalized recommendations.</p>
          <button onClick={() => navigate("/assessment")} className="gradient-btn px-6 py-3 rounded-xl text-sm flex items-center gap-2 mx-auto">
            Take Assessment <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0} className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground mb-1">Recommended Skills</h1>
            <p className="text-sm text-muted-foreground">Based on your assessment results, prioritized by relevance</p>
          </div>
          <button
            onClick={() => navigate("/assessment")}
            className="px-4 py-2 rounded-lg border border-border text-sm text-foreground hover:bg-muted/50 transition-colors"
          >
            Retake Assessment
          </button>
        </motion.div>

        {recTopSkills.length > 0 && (
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1} className="space-y-3">
            <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> AI Top Picks
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              {recTopSkills.slice(0, 3).map((s, i) => (
                <div key={i} className="glass-card-hover p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-foreground text-sm">{s.name}</h3>
                    <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-primary/10 text-primary">{s.priority}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{s.reason}</p>
                  <p className="text-xs text-foreground/80"><span className="font-medium">First step:</span> {s.first_step}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="grid gap-4">
          {sorted.map(([name, score], i) => {
            const cat = skillCategories.find((c) => c.name === name);
            const numericScore = score as number;
            const pct = Math.round((numericScore / Math.max(maxScore, 1)) * 100);
            const priority = getPriority(numericScore);
            return (
              <motion.div key={name} initial="hidden" animate="visible" variants={fadeUp} custom={i + 2} className="glass-card-hover p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground w-6">#{i + 1}</span>
                    <div>
                      <h3 className="font-display font-semibold text-foreground">{name}</h3>
                      <p className="text-xs text-muted-foreground">{cat?.description}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${priority.cls}`}>{priority.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full rounded-full bg-primary progress-glow" />
                  </div>
                  <span className="text-sm font-medium text-primary w-12 text-right">{pct}%</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Skills;
