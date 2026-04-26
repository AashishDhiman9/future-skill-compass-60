import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/context/AppContext";
import { toast } from "@/hooks/use-toast";
import { ADMIN_EMAIL, isAdminUser } from "@/lib/adminAuth";

const AdminLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, authLoading } = useApp();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (isAdminUser(user)) {
      const destination = (location.state as { from?: string } | null)?.from || "/admin";
      navigate(destination, { replace: true });
    }
  }, [user, authLoading, navigate, location.state]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password,
    });

    setLoading(false);

    if (error) {
      toast({
        title: "Admin login failed",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Admin login successful",
      description: "Opening the mentor approval dashboard.",
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/3 h-[440px] w-[440px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 h-[360px] w-[360px] rounded-full bg-accent/5 blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md">
        <button onClick={() => navigate("/")} className="mb-8 flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </button>

        <div className="glass-card p-8">
          <div className="mb-6 flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-bold text-foreground">SkillForge Admin</span>
          </div>

          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Admin Login</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Sign in with the designated admin account to review and approve mentor applications.
          </p>

          <div className="mb-5 rounded-xl border border-border/70 bg-background/50 p-4">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">Admin Email</p>
            <p className="mt-2 text-sm text-foreground">{ADMIN_EMAIL}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Password</label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="w-full rounded-lg border border-border bg-muted/50 px-4 py-2.5 text-sm text-foreground transition-all placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/20"
                placeholder="Enter admin password"
                autoComplete="current-password"
              />
            </div>

            <button type="submit" disabled={loading} className="gradient-btn mt-2 flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm disabled:opacity-70">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Continue as Admin
            </button>
          </form>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-border/70 bg-background/40 p-4">
            <Sparkles className="mt-0.5 h-4 w-4 text-primary" />
            <p className="text-sm text-muted-foreground">
              Once signed in, you can approve or reject mentor applications directly from the admin dashboard.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
