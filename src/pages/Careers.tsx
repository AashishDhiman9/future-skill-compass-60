import { motion } from "framer-motion";
import { ExternalLink, Code2, Brain, Palette, BarChart3, Briefcase, Megaphone, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useApp } from "@/context/AppContext";
import { careers } from "@/data/skillsData";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

// Map career titles -> LinkedIn search keyword strings
const LINKEDIN_KEYWORD_MAP: Record<string, string> = {
  "Full-Stack Developer": "Full Stack Developer React Node.js",
  "AI/ML Engineer": "Machine Learning Engineer AI Python",
  "UI/UX Designer": "UI UX Designer Figma Product Design",
  "Data Scientist": "Data Scientist Python SQL Machine Learning",
  "Product Manager": "Product Manager SaaS Strategy Roadmap",
  "Digital Marketing Specialist": "Digital Marketing Specialist SEO Growth Analytics",
};

// Visual identity per role — icon + gradient classes
const ROLE_VISUAL: Record<string, { icon: LucideIcon; gradient: string }> = {
  "Full-Stack Developer": { icon: Code2, gradient: "from-primary/30 via-primary/10 to-transparent" },
  "AI/ML Engineer": { icon: Brain, gradient: "from-neon-purple/30 via-neon-purple/10 to-transparent" },
  "UI/UX Designer": { icon: Palette, gradient: "from-pink-500/30 via-pink-500/10 to-transparent" },
  "Data Scientist": { icon: BarChart3, gradient: "from-blue-500/30 via-blue-500/10 to-transparent" },
  "Product Manager": { icon: Briefcase, gradient: "from-amber-500/30 via-amber-500/10 to-transparent" },
  "Digital Marketing Specialist": { icon: Megaphone, gradient: "from-neon-green/30 via-neon-green/10 to-transparent" },
};

const DEFAULT_LOCATION = "India";

const openLinkedInJobs = (role: string) => {
  const keywords = LINKEDIN_KEYWORD_MAP[role] ?? role;
  const url = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(
    keywords,
  )}&location=${encodeURIComponent(DEFAULT_LOCATION)}`;
  window.open(url, "_blank", "noopener,noreferrer");
};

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
      <TooltipProvider delayDuration={200}>
        <div className="max-w-5xl mx-auto space-y-6">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <h1 className="font-display text-2xl font-bold text-foreground mb-1">Career Paths</h1>
            <p className="text-sm text-muted-foreground">Explore careers that match your skill profile — and find live jobs on LinkedIn</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-5">
            {sorted.map((c, i) => {
              const matchCount = assessmentComplete ? c.skills.filter((s) => topSkills.includes(s)).length : 0;
              const visual = ROLE_VISUAL[c.title] ?? { icon: Sparkles, gradient: "from-primary/30 via-primary/10 to-transparent" };
              const Icon = visual.icon;
              return (
                <motion.div
                  key={c.title}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  custom={i + 1}
                  whileHover={{ scale: 1.03, y: -4 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className="glass-card-hover overflow-hidden flex flex-col group hover:shadow-[0_20px_50px_-15px_hsl(var(--primary)/0.35)]"
                >
                  {/* Illustrated header */}
                  <div className={`relative h-28 bg-gradient-to-br ${visual.gradient} overflow-hidden`}>
                    <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_1px_1px,hsl(var(--foreground)/0.15)_1px,transparent_0)] [background-size:14px_14px]" />
                    <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-foreground/5 blur-2xl" />
                    <motion.div
                      className="absolute right-5 top-1/2 -translate-y-1/2 w-16 h-16 rounded-2xl bg-background/40 backdrop-blur-sm border border-border/40 flex items-center justify-center shadow-lg"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }}
                    >
                      <Icon className="h-8 w-8 text-foreground" />
                    </motion.div>
                    <span className={`absolute top-3 left-3 text-xs px-2.5 py-1 rounded-full font-medium backdrop-blur-sm ${c.demand === "High" ? "bg-neon-green/20 text-neon-green border border-neon-green/30" : "bg-primary/20 text-primary border border-primary/30"}`}>
                      {c.demand} Demand
                    </span>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-display font-semibold text-lg text-foreground mb-2">{c.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{c.description}</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {c.skills.map((s) => (
                        <span key={s} className={`text-xs px-2 py-0.5 rounded-full border ${topSkills.includes(s) ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>
                          {s}
                        </span>
                      ))}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-3 border-t border-border/50">
                      <div className="flex flex-col">
                        <span className="text-sm text-foreground font-medium">{c.salary}</span>
                        {assessmentComplete && matchCount > 0 && (
                          <span className="text-xs text-primary">{matchCount}/{c.skills.length} skills matched</span>
                        )}
                      </div>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="sm"
                            onClick={() => openLinkedInJobs(c.title)}
                            aria-label={`Explore ${c.title} jobs on LinkedIn`}
                            className="rounded-full bg-gradient-to-r from-primary to-primary/70 text-primary-foreground shadow-md hover:shadow-[0_0_20px_hsl(var(--primary)/0.45)] hover:opacity-95 transition-all duration-300"
                          >
                            Explore Jobs
                            <ExternalLink className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">View real job opportunities on LinkedIn</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </TooltipProvider>
    </DashboardLayout>
  );
};

export default Careers;
