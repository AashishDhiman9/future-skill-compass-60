import { motion } from "framer-motion";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { careers } from "@/data/skillsData";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const Careers = () => {
  const { assessmentScores, assessmentComplete } = useApp();
  const topSkills = Object.entries(assessmentScores).sort(([, a], [, b]) => b - a).slice(0, 3).map(([n]) => n);

  const sorted = assessmentComplete
    ? [...careers].sort((a, b) => {
        const aMatch = a.skills.filter((s) => topSkills.includes(s)).length;
        const bMatch = b.skills.filter((s) => topSkills.includes(s)).length;
        return bMatch - aMatch;
      })
    : careers;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Career Paths</h1>
          <p className="text-sm text-muted-foreground">Explore careers that match your skill profile</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-5">
          {sorted.map((c, i) => {
            const matchCount = assessmentComplete ? c.skills.filter((s) => topSkills.includes(s)).length : 0;
            return (
              <motion.div key={c.title} initial="hidden" animate="visible" variants={fadeUp} custom={i + 1} className="glass-card-hover p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-display font-semibold text-lg text-foreground">{c.title}</h3>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${c.demand === "High" ? "bg-neon-green/10 text-neon-green" : "bg-primary/10 text-primary"}`}>
                    {c.demand} Demand
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{c.description}</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {c.skills.map((s) => (
                    <span key={s} className={`text-xs px-2 py-0.5 rounded-full border ${topSkills.includes(s) ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>
                      {s}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <span className="text-sm text-foreground font-medium">{c.salary}</span>
                  {assessmentComplete && matchCount > 0 && (
                    <span className="text-xs text-primary">{matchCount}/{c.skills.length} skills matched</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Careers;
