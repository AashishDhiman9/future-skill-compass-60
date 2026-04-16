import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { ClipboardList, Target, Map, TrendingUp, ArrowRight } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { skillCategories, careers } from "@/data/skillsData";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const DashboardHome = () => {
  const navigate = useNavigate();
  const { assessmentComplete, assessmentScores, completedSkills, goal } = useApp();

  // Build chart data
  const chartData = skillCategories.map((cat) => ({
    skill: cat.name,
    score: assessmentScores[cat.name] || 0,
    fullMark: 24,
  }));

  const topSkills = Object.entries(assessmentScores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const matchedCareers = assessmentComplete
    ? careers.filter((c) => c.skills.some((s) => topSkills.map(([n]) => n).includes(s))).slice(0, 3)
    : [];

  const totalProgress = completedSkills.length;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Your skill discovery overview</p>
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Assessment", value: assessmentComplete ? "Complete" : "Pending", icon: ClipboardList, color: "text-primary" },
            { label: "Top Skills", value: topSkills.length > 0 ? topSkills.length.toString() : "—", icon: Target, color: "text-neon-purple" },
            { label: "Career Matches", value: matchedCareers.length.toString(), icon: Map, color: "text-neon-green" },
            { label: "Skills Done", value: totalProgress.toString(), icon: TrendingUp, color: "text-primary" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial="hidden" animate="visible" variants={fadeUp} custom={i + 1} className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">{stat.label}</span>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <p className="font-display font-bold text-xl text-foreground">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Skill radar */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={5} className="glass-card p-6">
            <h2 className="font-display font-semibold text-foreground mb-4">Skill Distribution</h2>
            {assessmentComplete ? (
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={chartData}>
                  <PolarGrid stroke="hsl(222 30% 20%)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: "hsl(215 20% 55%)", fontSize: 11 }} />
                  <Radar dataKey="score" stroke="hsl(190 95% 55%)" fill="hsl(190 95% 55%)" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[260px] flex flex-col items-center justify-center text-muted-foreground text-sm">
                <ClipboardList className="h-10 w-10 mb-3 text-muted-foreground/50" />
                <p>Complete the assessment to see your skill chart</p>
                <button onClick={() => navigate("/assessment")} className="gradient-btn px-4 py-2 rounded-lg text-xs mt-3 flex items-center gap-1">
                  Take Assessment <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </motion.div>

          {/* Top skills / CTA */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={6} className="glass-card p-6">
            <h2 className="font-display font-semibold text-foreground mb-4">
              {assessmentComplete ? "Top Recommended Skills" : "Get Started"}
            </h2>
            {assessmentComplete ? (
              <div className="space-y-3">
                {topSkills.map(([name, score], i) => {
                  const cat = skillCategories.find((c) => c.name === name);
                  const pct = Math.round((score / 24) * 100);
                  return (
                    <div key={name} className="flex items-center gap-4">
                      <span className="text-xs font-medium text-muted-foreground w-6">{i + 1}.</span>
                      <div className="flex-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-foreground">{name}</span>
                          <span className="text-xs text-primary">{pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full bg-primary progress-glow transition-all duration-700" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
                <button onClick={() => navigate("/skills")} className="text-sm text-primary hover:underline mt-2 flex items-center gap-1">
                  View all skills <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  { label: "Take the skill assessment", path: "/assessment", done: false },
                  { label: "View your recommendations", path: "/skills", done: false },
                  { label: "Explore career paths", path: "/careers", done: false },
                  { label: "Set your first goal", path: "/goals", done: false },
                ].map((step, i) => (
                  <button key={i} onClick={() => navigate(step.path)} className="w-full flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all text-left">
                    <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center text-xs text-muted-foreground">{i + 1}</div>
                    <span className="text-sm text-foreground">{step.label}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Goal & Career matches */}
        {assessmentComplete && (
          <div className="grid lg:grid-cols-2 gap-6">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={7} className="glass-card p-6">
              <h2 className="font-display font-semibold text-foreground mb-4">Career Matches</h2>
              <div className="space-y-3">
                {matchedCareers.map((c) => (
                  <div key={c.title} className="flex items-center gap-3 p-3 rounded-lg border border-border/50">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">{c.title[0]}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{c.title}</p>
                      <p className="text-xs text-muted-foreground">{c.salary}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${c.demand === "High" ? "bg-neon-green/10 text-neon-green" : "bg-primary/10 text-primary"}`}>{c.demand}</span>
                  </div>
                ))}
                <button onClick={() => navigate("/careers")} className="text-sm text-primary hover:underline flex items-center gap-1">
                  Explore all careers <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </motion.div>

            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={8} className="glass-card p-6">
              <h2 className="font-display font-semibold text-foreground mb-4">Current Goal</h2>
              {goal ? (
                <div>
                  <p className="text-foreground font-medium mb-2">{goal.title}</p>
                  <p className="text-xs text-muted-foreground mb-3">Target: {goal.targetMonths} months</p>
                  <div className="h-3 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary progress-glow transition-all duration-700" style={{ width: `${goal.progress}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{goal.progress}% complete</p>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground mb-3">No goal set yet</p>
                  <button onClick={() => navigate("/goals")} className="gradient-btn px-4 py-2 rounded-lg text-xs">Set a Goal</button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DashboardHome;
