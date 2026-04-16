import { motion } from "framer-motion";
import { CheckCircle2, Clock, Circle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { skillCategories } from "@/data/skillsData";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const Progress = () => {
  const { completedSkills, toggleSkillComplete, assessmentScores } = useApp();
  const sorted = Object.entries(assessmentScores).sort(([, a], [, b]) => b - a);

  // Generate granular skill items from milestones
  const skillItems = skillCategories.map((cat) => ({
    name: cat.name,
    status: completedSkills.includes(cat.name) ? "completed" as const : "ongoing" as const,
    score: assessmentScores[cat.name] || 0,
  }));

  const completedCount = completedSkills.length;
  const totalCount = skillCategories.length;
  const overallPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Progress Tracker</h1>
          <p className="text-sm text-muted-foreground">Track your skill development journey</p>
        </motion.div>

        {/* Overall progress */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1} className="glass-card p-6">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-display font-semibold text-foreground">Overall Progress</h2>
            <span className="text-sm text-primary font-medium">{completedCount}/{totalCount} skills</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${overallPct}%` }} transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-primary progress-glow" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{overallPct}% complete</p>
        </motion.div>

        {/* Skill items */}
        <div className="space-y-3">
          {skillItems.map((item, i) => (
            <motion.div key={item.name} initial="hidden" animate="visible" variants={fadeUp} custom={i + 2}
              className="glass-card p-4 flex items-center gap-4 cursor-pointer hover:border-primary/30 transition-all"
              onClick={() => toggleSkillComplete(item.name)}>
              {item.status === "completed" ? (
                <CheckCircle2 className="h-5 w-5 text-neon-green shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground/40 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${item.status === "completed" ? "text-foreground line-through opacity-60" : "text-foreground"}`}>{item.name}</p>
                <p className="text-xs text-muted-foreground">{skillCategories.find((c) => c.name === item.name)?.description}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${item.status === "completed" ? "bg-neon-green/10 text-neon-green" : "bg-primary/10 text-primary"}`}>
                {item.status === "completed" ? "Completed" : "Ongoing"}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Progress;
