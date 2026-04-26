import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, Target, TrendingUp, BookOpen, ArrowRight, Zap, Brain, Rocket, ShieldCheck, Star } from "lucide-react";
import HeroIllustration from "@/components/HeroIllustration";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6 } }),
};

const features = [
  { icon: Brain, title: "AI-Powered Analysis", desc: "Smart assessment that maps your unique strengths to future-ready skills" },
  { icon: Target, title: "Personalized Roadmap", desc: "Step-by-step learning paths tailored to your goals and timeline" },
  { icon: TrendingUp, title: "Career Mapping", desc: "Discover careers that align with your skills and market demand" },
  { icon: BookOpen, title: "Curated Resources", desc: "Hand-picked courses, tools, and materials for every skill level" },
  { icon: Zap, title: "Progress Tracking", desc: "Visual dashboards to monitor your growth and celebrate milestones" },
  { icon: Rocket, title: "Goal Setting", desc: "Set ambitious goals and build accountability with smart reminders" },
];

const steps = [
  { num: "01", title: "Take Assessment", desc: "Answer a quick quiz about your interests and aptitudes" },
  { num: "02", title: "Get Your Profile", desc: "Receive personalized skill recommendations with priority levels" },
  { num: "03", title: "Follow Your Roadmap", desc: "Start learning with curated resources and track your progress" },
];

const testimonials = [
  { name: "Aarav K.", role: "Class 12 Student", text: "This platform helped me realize my passion for AI. I'm now building ML projects!", avatar: "AK" },
  { name: "Priya M.", role: "College Freshman", text: "The roadmap feature is incredible. I went from zero to landing an internship in 4 months.", avatar: "PM" },
  { name: "Rahul S.", role: "Career Changer", text: "Finally found clarity on which skills to focus on. The career mapping is spot-on.", avatar: "RS" },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-display font-bold text-lg text-foreground">SkillForge</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how" className="hover:text-foreground transition-colors">How It Works</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/admin/login")} className="hidden rounded-lg border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-muted/50 md:block">
              Admin Login
            </button>
            <button onClick={() => navigate("/auth?intent=mentor")} className="hidden rounded-lg border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-muted/50 md:block">
              Join as Mentor
            </button>
            <button onClick={() => navigate("/auth")} className="gradient-btn px-5 py-2 rounded-lg text-sm">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm mb-8">
              <Sparkles className="h-4 w-4" /> Future-Ready Skills Platform
            </motion.div>
            <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1} className="font-display text-5xl md:text-6xl xl:text-7xl font-bold leading-tight mb-6">
              Discover the Skills You{" "}
              <span className="gradient-text">Need for the Future</span>
            </motion.h1>
            <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2} className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-10">
              AI-powered skill assessment that identifies your strengths, maps them to high-demand careers, and creates a personalized learning roadmap.
            </motion.p>
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4">
              <button onClick={() => navigate("/auth")} className="gradient-btn px-8 py-3.5 rounded-xl text-base flex items-center gap-2 font-semibold hover:scale-[1.03] transition-transform">
                Get Started Free <ArrowRight className="h-5 w-5" />
              </button>
              <button onClick={() => navigate("/admin/login")} className="px-8 py-3.5 rounded-xl border border-border text-foreground hover:bg-muted/50 hover:border-primary/40 transition-all text-base flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" /> Admin Login
              </button>
              <button onClick={() => { document.getElementById("how")?.scrollIntoView({ behavior: "smooth" }); }} className="px-8 py-3.5 rounded-xl border border-border text-foreground hover:bg-muted/50 hover:border-primary/40 transition-all text-base">
                How It Works
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <HeroIllustration />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Everything You Need to <span className="gradient-text">Level Up</span></h2>
            <p className="text-muted-foreground max-w-xl mx-auto">A complete ecosystem to identify, develop, and track future-relevant skills.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i} className="glass-card-hover p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2 text-foreground">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-24 px-6 bg-muted/20">
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">How It <span className="gradient-text">Works</span></h2>
            <p className="text-muted-foreground">Three simple steps to discover your future path.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <motion.div key={s.num} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i} className="text-center">
                <div className="text-6xl font-display font-bold gradient-text mb-4">{s.num}</div>
                <h3 className="font-display font-semibold text-xl mb-2 text-foreground">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">What Students <span className="gradient-text">Say</span></h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={t.name} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i} className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm">{t.avatar}</div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">"{t.text}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="max-w-3xl mx-auto text-center glass-card p-12 neon-border">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-foreground">Ready to Discover Your <span className="gradient-text">Future Skills</span>?</h2>
          <p className="text-muted-foreground mb-8">Join thousands of students building their future, one skill at a time.</p>
          <button onClick={() => navigate("/auth")} className="gradient-btn px-8 py-3.5 rounded-xl text-base flex items-center gap-2 mx-auto font-semibold">
            Start Your Journey <ArrowRight className="h-5 w-5" />
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-display font-bold text-foreground">SkillForge</span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">About</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <p className="text-xs text-muted-foreground">© 2026 SkillForge. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
