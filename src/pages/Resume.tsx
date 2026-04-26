import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useApp } from "@/context/AppContext";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const Resume = () => {
  const { profile, assessmentScores } = useApp();
  const topSkills = Object.entries(assessmentScores).sort(([, a], [, b]) => b - a).slice(0, 4).map(([n]) => n);

  const [form, setForm] = useState({
    objective: "Aspiring technology professional seeking opportunities to apply and grow skills in software development and emerging technologies.",
    education: profile?.class ? `Class ${profile.class}, ${profile.stream || "Science"} Stream` : "Class 12, Science Stream",
    projects: "Personal Portfolio Website\nML-based Image Classifier\nE-commerce Dashboard",
  });

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Resume Builder</h1>
          <p className="text-sm text-muted-foreground">Create a professional resume based on your skill profile</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Editor */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1} className="glass-card p-6 space-y-4">
            <h2 className="font-display font-semibold text-foreground">Edit Details</h2>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Objective</label>
              <textarea value={form.objective} onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))} rows={3}
                className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Education</label>
              <input value={form.education} onChange={(e) => setForm((f) => ({ ...f, education: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Projects (one per line)</label>
              <textarea value={form.projects} onChange={(e) => setForm((f) => ({ ...f, projects: e.target.value }))} rows={4}
                className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all resize-none" />
            </div>
          </motion.div>

          {/* Preview */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={2} className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-foreground">Preview</h2>
              <button className="gradient-btn px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"><Download className="h-3 w-3" /> Export</button>
            </div>
            <div className="bg-background/50 rounded-lg p-6 text-sm space-y-4 border border-border/50">
              <div className="text-center border-b border-border/50 pb-3">
                <h3 className="font-display font-bold text-lg text-foreground">{profile?.name || "Your Name"}</h3>
                <p className="text-xs text-muted-foreground">{profile?.email || "email@example.com"}</p>
              </div>
              <div>
                <h4 className="font-semibold text-primary text-xs uppercase tracking-wider mb-1">Objective</h4>
                <p className="text-muted-foreground text-xs leading-relaxed">{form.objective}</p>
              </div>
              <div>
                <h4 className="font-semibold text-primary text-xs uppercase tracking-wider mb-1">Education</h4>
                <p className="text-muted-foreground text-xs">{form.education}</p>
              </div>
              <div>
                <h4 className="font-semibold text-primary text-xs uppercase tracking-wider mb-1">Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {topSkills.map((s) => (
                    <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{s}</span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-primary text-xs uppercase tracking-wider mb-1">Projects</h4>
                <ul className="space-y-1">
                  {form.projects.split("\n").filter(Boolean).map((p, i) => (
                    <li key={i} className="text-muted-foreground text-xs flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-primary shrink-0" /> {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Resume;
