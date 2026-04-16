import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { resources, skillCategories } from "@/data/skillsData";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }) };

const Resources = () => {
  const [filter, setFilter] = useState("All");
  const filtered = filter === "All" ? resources : resources.filter((r) => r.skill === filter);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Resources</h1>
          <p className="text-sm text-muted-foreground">Curated courses, tools, and materials</p>
        </motion.div>

        <div className="flex flex-wrap gap-2">
          {["All", ...skillCategories.map((c) => c.name)].map((cat) => (
            <button key={cat} onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === cat ? "bg-primary/10 text-primary border border-primary/30" : "text-muted-foreground hover:text-foreground border border-border/50"}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r, i) => (
            <motion.a key={r.title} href={r.url} target="_blank" rel="noopener noreferrer"
              initial="hidden" animate="visible" variants={fadeUp} custom={i + 1}
              className="glass-card-hover p-5 block">
              <div className="flex items-start justify-between mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${r.type === "course" ? "bg-primary/10 text-primary" : r.type === "tool" ? "bg-neon-green/10 text-neon-green" : "bg-accent/10 text-accent"}`}>
                  {r.type}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">{r.title}</h3>
              <p className="text-xs text-muted-foreground">{r.platform} · {r.skill}</p>
            </motion.a>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Resources;
