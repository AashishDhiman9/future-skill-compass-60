import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { ClipboardList, Target, Map, TrendingUp, ArrowRight, Sparkles, Flame, Video, CalendarDays } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { skillCategories } from "@/data/skillsData";
import { useToast } from "@/hooks/use-toast";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
};

const priorityStyles: Record<string, string> = {
  High: "bg-neon-green/15 text-neon-green border-neon-green/30",
  Medium: "bg-primary/15 text-primary border-primary/30",
  Low: "bg-muted text-muted-foreground border-border",
};

const DashboardHome = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { profile, user, completedSkills, goal } = useApp();

  const assessmentComplete = !!profile?.assessment_complete;
  const scores = profile?.skill_scores ?? {};
  const recs = profile?.recommendations ?? null;

  // Build chart from real scores; fall back to skill categories
  const maxScore = Math.max(1, ...Object.values(scores).map((n) => Number(n) || 0));
  const chartData = skillCategories.map((cat) => ({
    skill: cat.name,
    score: Number(scores[cat.name] ?? 0),
    fullMark: Math.max(maxScore, 10),
  }));
  const { data: bookings = [] } = useQuery({
    queryKey: ["user-bookings", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id,date,time,status,meet_link,mentor:mentors!bookings_mentor_id_fkey(id,expertise,profiles!mentors_user_id_fkey(name))")
        .eq("user_id", user!.id)
        .order("date", { ascending: true });

      if (error) {
        throw error;
      }

      return data ?? [];
    },
  });

  const upcomingSessions = useMemo(
    () =>
      bookings.filter((booking) => booking.status !== "cancelled").map((booking) => {
        const mentor = Array.isArray(booking.mentor) ? booking.mentor[0] : booking.mentor;
        const mentorProfile = mentor && Array.isArray(mentor.profiles) ? mentor.profiles[0] : mentor?.profiles;

        return {
          ...booking,
          mentorName: mentorProfile?.name ?? mentor?.expertise ?? "Mentor",
          mentorExpertise: mentor?.expertise ?? "Mentor session",
        };
      }),
    [bookings],
  );

  const deletePendingRequestMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase.from("bookings").delete().eq("id", bookingId);

      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["user-bookings", user?.id] });
      toast({
        title: "Request deleted",
        description: "Your pending mentor request has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to delete request",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">
            {profile?.name ? `Welcome back, ${profile.name.split(" ")[0]}` : "Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {assessmentComplete
              ? "Your AI-powered skill profile is ready."
              : "Take the assessment to unlock personalized recommendations."}
          </p>
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Assessment",
              value: assessmentComplete ? "Complete" : "Pending",
              icon: ClipboardList,
              color: "text-primary",
            },
            {
              label: "Top Skills",
              value: recs?.top_skills?.length ? String(recs.top_skills.length) : "—",
              icon: Target,
              color: "text-neon-purple",
            },
            {
              label: "Career Matches",
              value: recs?.careers?.length ? String(recs.careers.length) : "—",
              icon: Map,
              color: "text-neon-green",
            },
            {
              label: "Skills Done",
              value: String(completedSkills.length),
              icon: TrendingUp,
              color: "text-primary",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={i + 1}
              whileHover={{ y: -3, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="glass-card p-4 hover:shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.3)] hover:border-primary/30 transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">{stat.label}</span>
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
                >
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </motion.div>
              </div>
              <p className="font-display font-bold text-xl text-foreground">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={4} className="glass-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" />
                Upcoming Sessions
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Track your mentor bookings and jump into confirmed calls from here.
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate("/mentors")}>
              Find a mentor
            </Button>
          </div>

          <div className="mt-5 space-y-3">
            {upcomingSessions.length ? (
              upcomingSessions.slice(0, 4).map((session) => (
                <div key={session.id} className="rounded-xl border border-border/60 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-foreground">{session.mentorName}</p>
                        <Badge variant="outline">{session.status}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{session.mentorExpertise}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {new Date(`${session.date}T00:00:00`).toLocaleDateString()} at {session.time.slice(0, 5)}
                      </p>
                    </div>
                    {session.meet_link ? (
                      <Button type="button" onClick={() => window.open(session.meet_link, "_blank", "noopener,noreferrer")}>
                        <Video className="mr-2 h-4 w-4" />
                        Meet
                      </Button>
                    ) : session.status === "pending" ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={deletePendingRequestMutation.isPending}
                        onClick={() => deletePendingRequestMutation.mutate(session.id)}
                      >
                        Delete request
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {session.status === "pending" ? "Awaiting confirmation" : "Meet link coming soon"}
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border/70 p-6 text-center">
                <p className="text-sm font-medium text-foreground">No sessions booked yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Book a mentor to see upcoming sessions and Meet links here.
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* AI summary card */}
        {assessmentComplete && recs?.summary && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={5}
            className="glass-card p-6 relative overflow-hidden"
          >
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
            <div className="relative flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-foreground mb-1">Your AI Profile</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{recs.summary}</p>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Skill radar */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={6} className="glass-card p-6">
            <h2 className="font-display font-semibold text-foreground mb-4">Skill Distribution</h2>
            {assessmentComplete ? (
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={chartData}>
                  <PolarGrid stroke="hsl(222 30% 20%)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: "hsl(215 20% 55%)", fontSize: 11 }} />
                  <Radar
                    dataKey="score"
                    stroke="hsl(190 95% 55%)"
                    fill="hsl(190 95% 55%)"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[260px] flex flex-col items-center justify-center text-muted-foreground text-sm">
                <ClipboardList className="h-10 w-10 mb-3 text-muted-foreground/50" />
                <p>Complete the assessment to see your skill chart</p>
                <button
                  onClick={() => navigate("/assessment")}
                  className="gradient-btn px-4 py-2 rounded-lg text-xs mt-3 flex items-center gap-1"
                >
                  Take Assessment <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </motion.div>

          {/* Top recommended skills (AI) */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={7} className="glass-card p-6">
            <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
              <Flame className="h-4 w-4 text-primary" /> Top Future Skills
            </h2>
            {assessmentComplete && recs?.top_skills?.length ? (
              <div className="space-y-3">
                {recs.top_skills.map((s, i) => (
                  <div key={s.name} className="p-3 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-medium text-muted-foreground">{i + 1}.</span>
                        <span className="text-sm font-semibold text-foreground truncate">{s.name}</span>
                      </div>
                      <span className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border ${priorityStyles[s.priority] ?? priorityStyles.Medium}`}>
                        {s.priority}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-2">{s.reason}</p>
                    <p className="text-xs text-primary/90"><span className="text-muted-foreground">Next:</span> {s.first_step}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  { label: "Take the AI assessment", path: "/assessment" },
                  { label: "View skills & roadmap", path: "/skills" },
                  { label: "Explore career paths", path: "/careers" },
                  { label: "Set your first goal", path: "/goals" },
                ].map((step, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(step.path)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all text-left"
                  >
                    <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center text-xs text-muted-foreground">
                      {i + 1}
                    </div>
                    <span className="text-sm text-foreground">{step.label}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* AI Career matches & Goal */}
        {assessmentComplete && (
          <div className="grid lg:grid-cols-2 gap-6">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={8} className="glass-card p-6">
              <h2 className="font-display font-semibold text-foreground mb-4">Career Matches</h2>
              <div className="space-y-3">
                {(recs?.careers ?? []).map((c) => (
                  <div key={c.title} className="p-3 rounded-lg border border-border/50">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-sm font-medium text-foreground truncate">{c.title}</p>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                        {Math.round(c.match_pct)}% match
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{c.why}</p>
                  </div>
                ))}
                {(!recs?.careers || recs.careers.length === 0) && (
                  <p className="text-sm text-muted-foreground">Complete the assessment to see career matches.</p>
                )}
                <button
                  onClick={() => navigate("/careers")}
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  Explore all careers <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </motion.div>

            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={9} className="glass-card p-6">
              <h2 className="font-display font-semibold text-foreground mb-4">Current Goal</h2>
              {goal ? (
                <div>
                  <p className="text-foreground font-medium mb-2">{goal.title}</p>
                  <p className="text-xs text-muted-foreground mb-3">Target: {goal.targetMonths} months</p>
                  <div className="h-3 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary progress-glow transition-all duration-700"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">{goal.progress}% complete</p>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground mb-3">No goal set yet</p>
                  <button onClick={() => navigate("/goals")} className="gradient-btn px-4 py-2 rounded-lg text-xs">
                    Set a Goal
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Retake CTA */}
        {assessmentComplete && (
          <div className="flex justify-center">
            <button
              onClick={() => navigate("/assessment")}
              className="text-sm text-muted-foreground hover:text-foreground border border-border/60 hover:border-primary/40 transition-colors px-4 py-2 rounded-lg"
            >
              Retake assessment
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DashboardHome;
