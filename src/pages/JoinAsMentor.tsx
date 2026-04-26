import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { Loader2, ShieldCheck, Sparkles } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type MentorApplication = {
  approval_status: "pending" | "approved" | "rejected";
  bio: string;
  experience: number;
  expertise: string;
  price: number;
  skills: string[];
};

const getMentorSchemaError = (message: string) => {
  const normalized = message.toLowerCase();
  if (
    normalized.includes("could not find the table 'public.mentors'") ||
    normalized.includes("relation \"public.mentors\" does not exist") ||
    normalized.includes("relation \"mentors\" does not exist")
  ) {
    return "The mentor marketplace tables have not been created in Supabase yet. Run the mentor migration, then try again.";
  }

  return message;
};

const JoinAsMentor = () => {
  const { user, profile, refreshProfile } = useApp();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    expertise: "",
    experience: "",
    price: "",
    bio: "",
    skills: "",
  });

  const { data: application, isLoading } = useQuery({
    queryKey: ["mentor-application", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentors")
        .select("approval_status,bio,experience,expertise,price,skills")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (error) {
        throw new Error(getMentorSchemaError(error.message));
      }

      return data as MentorApplication | null;
    },
  });

  useEffect(() => {
    if (!application) {
      return;
    }

    setForm({
      expertise: application.expertise ?? "",
      experience: String(application.experience ?? ""),
      price: String(application.price ?? ""),
      bio: application.bio ?? "",
      skills: (application.skills ?? []).join(", "),
    });
  }, [application]);

  const statusLabel = useMemo(() => {
    if (application?.approval_status === "approved") return "Approved";
    if (application?.approval_status === "rejected") return "Needs updates";
    if (application?.approval_status === "pending") return "Pending review";
    return "Not submitted";
  }, [application]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) {
        throw new Error("You need to be signed in to apply as a mentor.");
      }

      const skills = form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      const payload = {
        user_id: user.id,
        expertise: form.expertise.trim(),
        experience: Number(form.experience),
        price: Number(form.price),
        bio: form.bio.trim(),
        skills,
        approval_status: "pending" as const,
      };

      if (!payload.expertise || !payload.bio || !payload.skills.length) {
        throw new Error("Please complete the form before submitting.");
      }

      const { error } = await supabase.from("mentors").upsert(payload, { onConflict: "user_id" });

      if (error) {
        throw new Error(getMentorSchemaError(error.message));
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["mentor-application", user?.id] });
      await refreshProfile();
      toast({
        title: "Mentor application submitted",
        description: "An admin can now review and approve your mentor profile.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to submit application",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = () => {
    submitMutation.mutate();
  };

  if (profile?.role === "mentor") {
    return <Navigate to="/mentor-dashboard" replace />;
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            Join as mentor
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Apply to become a mentor on SkillForge.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Share your expertise, pricing, and mentoring style. Your profile stays pending until an admin approves it.
              </p>
            </div>
            <Card className="border-border/70 bg-card/95">
              <CardContent className="space-y-3 p-5">
                <p className="text-sm text-muted-foreground">Application status</p>
                <p className="text-2xl font-semibold text-foreground">{statusLabel}</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Admin approval finalizes mentor access. Once approved, your existing account is redirected to the mentor dashboard.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <Card className="border-border/70 bg-card/95">
          <CardContent className="space-y-6 p-6">
            {isLoading ? (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading mentor application...
              </div>
            ) : null}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Primary expertise</label>
                <Input value={form.expertise} onChange={(event) => handleChange("expertise", event.target.value)} placeholder="Frontend Engineering" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Years of experience</label>
                <Input value={form.experience} onChange={(event) => handleChange("experience", event.target.value)} placeholder="8" type="number" min="0" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Session price</label>
                <Input value={form.price} onChange={(event) => handleChange("price", event.target.value)} placeholder="120" type="number" min="0" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Skills</label>
                <Input value={form.skills} onChange={(event) => handleChange("skills", event.target.value)} placeholder="React, UX, Career coaching" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Mentor bio</label>
              <Textarea
                value={form.bio}
                onChange={(event) => handleChange("bio", event.target.value)}
                placeholder="Describe how you help students and professionals grow."
                rows={6}
              />
            </div>

            <div className="rounded-2xl border border-border/70 bg-background/60 p-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-primary" />
                <p>
                  Manual approval flow: an admin reviews this application, verifies profile quality, and then updates your role to
                  `mentor`. No public listing is shown until approval.
                </p>
              </div>
            </div>

            <Button className="w-full sm:w-auto" onClick={handleSubmit} disabled={submitMutation.isPending}>
              {submitMutation.isPending ? "Submitting..." : application ? "Update application" : "Submit application"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default JoinAsMentor;
