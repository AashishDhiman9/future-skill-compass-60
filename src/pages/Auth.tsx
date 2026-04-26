import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/context/AppContext";
import { toast } from "@/hooks/use-toast";
import { hasOnboardingPending, markOnboardingPending, redirectUser } from "@/lib/authFlow";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
  class: z.string().trim().max(40).optional(),
  stream: z.string().trim().max(40).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const Auth = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", class: "", stream: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, profile, authLoading } = useApp();
  const mentorIntent = searchParams.get("intent") === "mentor";

  useEffect(() => {
    if (mentorIntent) {
      setIsSignup(false);
    }
  }, [mentorIntent]);

  // Redirect already-authenticated users
  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated) {
      navigate(redirectUser(profile, hasOnboardingPending(user?.id)), { replace: true });
    }
  }, [user, isAuthenticated, profile, authLoading, navigate]);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignup) {
        const parsed = signupSchema.safeParse(form);
        if (!parsed.success) {
          toast({ title: "Invalid input", description: parsed.error.issues[0].message, variant: "destructive" });
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: {
              name: parsed.data.name,
              class: parsed.data.class ?? "",
              stream: parsed.data.stream ?? "",
            },
          },
        });
        if (error) {
          // Supabase returns "User already registered" when account exists
          const msg = error.message.toLowerCase();
          if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
            toast({
              title: "Account already exists",
              description: "Please log in instead.",
              variant: "destructive",
            });
            setIsSignup(false);
          } else {
            toast({ title: "Sign-up failed", description: error.message, variant: "destructive" });
          }
          return;
        }

        if (data.user?.id) {
          markOnboardingPending(data.user.id);
        }

        if (data.session && data.user) {
          toast({ title: "Account created", description: "Let's set up your interests." });
          navigate("/onboarding/interests", { replace: true });
          return;
        }

        toast({ title: "Account created", description: "Sign in to continue and finish onboarding." });
      } else {
        const parsed = loginSchema.safeParse(form);
        if (!parsed.success) {
          toast({ title: "Invalid input", description: parsed.error.issues[0].message, variant: "destructive" });
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes("invalid")) {
            toast({
              title: "Invalid credentials",
              description: "No account found, or wrong password. Sign up if you're new.",
              variant: "destructive",
            });
          } else {
            toast({ title: "Login failed", description: error.message, variant: "destructive" });
          }
          return;
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // Route back through the app so the existing auth listener can finish the session and redirect.
        redirectTo: `${window.location.origin}/auth`,
      },
    });

    if (error) {
      toast({ title: "Google sign-in failed", description: error.message, variant: "destructive" });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/3 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 text-sm">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </button>

        <div className="glass-card p-8">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-display font-bold text-lg text-foreground">SkillForge</span>
          </div>

          <h1 className="font-display text-2xl font-bold text-foreground mb-1">
            {mentorIntent ? (isSignup ? "Create Mentor Account" : "Mentor Login") : isSignup ? "Create Account" : "Welcome Back"}
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            {mentorIntent
              ? isSignup
                ? "Create your account to apply as a mentor"
                : "Approved mentors can log in here with the same account"
              : isSignup
                ? "Start your skill discovery journey"
                : "Log in to continue"}
          </p>

          <button
            type="button"
            onClick={() => {
              if (mentorIntent && !isSignup) {
                setIsSignup(true);
                toast({
                  title: "Create mentor account",
                  description: "New mentors should create an account first. Approved mentors can log in below.",
                });
                return;
              }

              if (mentorIntent && isSignup) {
                setIsSignup(false);
                toast({
                  title: "Already approved?",
                  description: "Log in with the same approved mentor account to open the mentor dashboard.",
                });
                return;
              }

              setIsSignup(true);
              toast({
                title: "Join as Mentor",
                description: "Create your account first, then apply from the mentor marketplace.",
              });
            }}
            className="mb-4 w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/50"
          >
            {mentorIntent ? (isSignup ? "Already approved? Log in" : "New mentor? Create account") : "Join as Mentor"}
          </button>

          {mentorIntent ? (
            <div className="mb-4 flex items-start gap-3 rounded-xl border border-border/70 bg-background/50 p-4 text-sm text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-primary" />
              <p>
                If your mentor request was approved by the admin panel, just log in with the same account. You will be redirected to the mentor dashboard automatically.
              </p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-2.5 rounded-lg bg-background border border-border hover:bg-muted/50 transition-colors text-sm font-medium text-foreground mb-4 disabled:opacity-60"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/>
              <path fill="#FBBC05" d="M5.84 14.11A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.11V7.05H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.95l3.66-2.84Z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-4">
            <div className="h-px bg-border flex-1" />
            <span className="text-xs text-muted-foreground">or {isSignup ? "sign up" : "log in"} with email</span>
            <div className="h-px bg-border flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Full Name</label>
                <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} required maxLength={80}
                  className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                  placeholder="Your name" />
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Email</label>
              <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required maxLength={255} autoComplete="email"
                className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Password</label>
              <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required minLength={6} maxLength={72}
                autoComplete={isSignup ? "new-password" : "current-password"}
                className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                placeholder="••••••••" />
            </div>
            {isSignup && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Class</label>
                  <input type="text" value={form.class} onChange={(e) => update("class", e.target.value)} maxLength={40}
                    className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                    placeholder="e.g. 12th" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Stream</label>
                  <input type="text" value={form.stream} onChange={(e) => update("stream", e.target.value)} maxLength={40}
                    className="w-full px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-foreground text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
                    placeholder="e.g. Science" />
                </div>
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full gradient-btn py-3 rounded-lg text-sm mt-2 flex items-center justify-center gap-2 disabled:opacity-70">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSignup ? "Create Account" : "Log In"}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
            <button onClick={() => setIsSignup(!isSignup)} className="text-primary hover:underline">
              {isSignup ? "Log in" : "Sign up"}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
