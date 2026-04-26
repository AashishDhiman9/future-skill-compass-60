import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Circle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { roadmaps, skillCategories } from "@/data/skillsData";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const Roadmap = () => {
  const { assessmentScores } = useApp();
  const topSkill = Object.entries(assessmentScores).sort(([, a], [, b]) => b - a)[0]?.[0] || "Coding";
  const [activeSkill, setActiveSkill] = useState(topSkill);
  const steps = roadmaps[activeSkill] || roadmaps["Coding"];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Learning Roadmap</h1>
          <p className="text-sm text-muted-foreground">Your step-by-step path from beginner to expert</p>
        </motion.div>

        {/* Skill tabs */}
        <div className="flex flex-wrap gap-2">
          {skillCategories.map((cat) => (
            <button key={cat.name} onClick={() => setActiveSkill(cat.name)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${activeSkill === cat.name ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:text-foreground border border-border/50 hover:border-primary/20"}`}>
              {cat.name}
            </button>
          ))}
        </div>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border/50" />
          <div className="space-y-8">
            {steps.map((step, i) => (
              <motion.div key={step.level} initial="hidden" animate="visible" variants={fadeUp} custom={i + 1} className="relative pl-12">
                <div className={`absolute left-2.5 top-1.5 w-4 h-4 rounded-full border-2 ${i === 0 ? "bg-primary border-primary" : "border-muted-foreground/30 bg-background"}`} />
                <div className="glass-card p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-xs text-primary font-medium">{step.level}</span>
                      <h3 className="font-display font-semibold text-foreground">{step.title}</h3>
                    </div>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{step.duration}</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2 mt-3">
                    {step.milestones.map((m) => (
                      <div key={m} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Circle className="h-3 w-3 text-primary/50 shrink-0" />
                        {m}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Roadmap;
