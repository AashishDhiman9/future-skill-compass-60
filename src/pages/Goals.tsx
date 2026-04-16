import { useState } from "react";
import { motion } from "framer-motion";
import { Flag, Target } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const presets = [
  "Become a Full-Stack Developer in 6 months",
  "Learn AI & Machine Learning in 8 months",
  "Master UI/UX Design in 4 months",
  "Build Data Science Skills in 6 months",
];

const Goals = () => {
  const { goal, setGoal, updateGoalProgress } = useApp();
  const [title, setTitle] = useState("");
  const [months, setMonths] = useState(6);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setGoal({ title: title.trim(), targetMonths: months, progress: 0 });
    setTitle("");
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Goal Setting</h1>
          <p className="text-sm text-muted-foreground">Set ambitious goals and track your journey</p>
        </motion.div>

        {goal ? (
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1} className="glass-card p-6 neon-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-foreground">{goal.title}</h2>
                <p className="text-xs text-muted-foreground">Target: {goal.targetMonths} months</p>
              </div>
            </div>
            <div className="mb-3">
              <div className="flex justify-between mb-1">
                <span className="text-xs text-muted-foreground">Progress</span>
                <span className="text-xs text-primary">{goal.progress}%</span>
              </div>
              <div className="h-3 rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full bg-primary progress-glow transition-all duration-500" style={{ width: `${goal.progress}%` }} />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              {[10, 25, 50, 75, 100].map((val) => (
                <button key={val} onClick={() => updateGoalProgress(val)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${goal.progress >= val ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/20"}`}>
                  {val}%
                </button>
              ))}
            </div>
            <button onClick={() => setGoal({ title: "", targetMonths: 6, progress: 0 })} className="text-xs text-destructive hover:underline mt-4 block">
              Reset goal
            </button>
          </motion.div>
        ) : (
          <>
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1} className="glass-card p-6">
              <h2 className="font-display font-semibold text-foreground mb-4">Set a New Goal</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Goal Title</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required
                    className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                    placeholder="e.g. Become a Web Developer in 6 months" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Target Duration (months)</label>
                  <input type="number" min={1} max={24} value={months} onChange={(e) => setMonths(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all" />
                </div>
                <button type="submit" className="gradient-btn px-6 py-2.5 rounded-lg text-sm">Create Goal</button>
              </form>
            </motion.div>

            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={2}>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Quick presets</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {presets.map((p) => (
                  <button key={p} onClick={() => { setTitle(p); }}
                    className="glass-card-hover p-3 text-left text-sm text-foreground flex items-center gap-2">
                    <Flag className="h-4 w-4 text-primary shrink-0" /> {p}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Goals;
