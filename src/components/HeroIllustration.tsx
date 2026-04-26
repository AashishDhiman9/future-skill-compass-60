import { motion } from "framer-motion";
import { Sparkles, Brain, Rocket, Code2, Target, TrendingUp } from "lucide-react";

/**
 * Animated hero illustration — pure SVG + framer-motion.
 * Zero network cost, fully themeable via design tokens.
 */
const HeroIllustration = () => {
  const orbits = [
    { icon: Brain, angle: 0, color: "text-primary", delay: 0 },
    { icon: Code2, angle: 60, color: "text-neon-purple", delay: 0.2 },
    { icon: Target, angle: 120, color: "text-neon-green", delay: 0.4 },
    { icon: Rocket, angle: 180, color: "text-primary", delay: 0.6 },
    { icon: TrendingUp, angle: 240, color: "text-neon-purple", delay: 0.8 },
    { icon: Sparkles, angle: 300, color: "text-neon-green", delay: 1.0 },
  ];

  return (
    <div className="relative w-full aspect-square max-w-[460px] mx-auto">
      {/* Glow rings */}
      <motion.div
        className="absolute inset-0 rounded-full border border-primary/20"
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute inset-8 rounded-full border border-accent/20"
        animate={{ rotate: -360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute inset-16 rounded-full border border-primary/10"
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      />

      {/* Center core */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent blur-2xl opacity-60 rounded-full" />
          <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_60px_hsl(var(--primary)/0.5)]">
            <Sparkles className="h-12 w-12 text-primary-foreground" />
          </div>
        </div>
      </motion.div>

      {/* Orbiting icons */}
      {orbits.map((o, i) => {
        const rad = (o.angle * Math.PI) / 180;
        const r = 42; // % of container
        const x = 50 + r * Math.cos(rad);
        const y = 50 + r * Math.sin(rad);
        return (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
            transition={{
              opacity: { delay: o.delay, duration: 0.6 },
              scale: { delay: o.delay, duration: 0.6 },
              y: { duration: 2.5, repeat: Infinity, delay: o.delay, ease: "easeInOut" },
            }}
          >
            <div className="glass-card p-3 rounded-2xl border-primary/20 hover:border-primary/50 transition-colors">
              <o.icon className={`h-6 w-6 ${o.color}`} />
            </div>
          </motion.div>
        );
      })}

      {/* Floating particles */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={`p-${i}`}
          className="absolute w-1.5 h-1.5 rounded-full bg-primary"
          style={{
            left: `${15 + (i * 9) % 70}%`,
            top: `${20 + (i * 13) % 60}%`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: 3 + (i % 3),
            repeat: Infinity,
            delay: i * 0.3,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default HeroIllustration;
