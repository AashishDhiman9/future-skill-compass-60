import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, ShieldCheck, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useApp } from "@/context/AppContext";

type MentorReviewRow = {
  id: string;
  user_id: string;
  expertise: string;
  experience: number;
  price: number;
  bio: string;
  skills: string[];
  approval_status: "pending" | "approved" | "rejected";
  profiles:
    | {
        name: string | null;
        email: string | null;
      }
    | {
        name: string | null;
        email: string | null;
      }[]
    | null;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { logout } = useApp();

  const { data: applications = [], isLoading, isError, error } = useQuery({
    queryKey: ["admin-mentor-applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentors")
        .select("id,user_id,expertise,experience,price,bio,skills,approval_status,profiles!mentors_user_id_fkey(name,email)")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      return (data ?? []) as MentorReviewRow[];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ userId, mentorId, status }: { userId: string; mentorId: string; status: "approved" | "rejected" }) => {
      const { error: mentorError } = await supabase
        .from("mentors")
        .update({ approval_status: status })
        .eq("id", mentorId);

      if (mentorError) {
        throw mentorError;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({ role: status === "approved" ? "mentor" : "user" })
        .eq("id", userId);

      if (profileError) {
        throw profileError;
      }
    },
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["admin-mentor-applications"] });
      toast({
        title: variables.status === "approved" ? "Mentor approved" : "Application rejected",
        description: variables.status === "approved"
          ? "The mentor can now access the mentor dashboard."
          : "The application was marked for revision.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to update application",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const grouped = useMemo(() => {
    const pending = applications.filter((application) => application.approval_status === "pending");
    const reviewed = applications.filter((application) => application.approval_status !== "pending");
    return { pending, reviewed };
  }, [applications]);

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Admin Panel</p>
              <h1 className="font-display text-xl font-bold text-foreground">Mentor Approvals</h1>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>Log out</Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <section className="grid gap-4 md:grid-cols-3">
          <Card className="border-border/70 bg-card/95">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Pending applications</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">{grouped.pending.length}</p>
            </CardContent>
          </Card>
          <Card className="border-border/70 bg-card/95">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Reviewed applications</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">{grouped.reviewed.length}</p>
            </CardContent>
          </Card>
          <Card className="border-border/70 bg-card/95">
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Total mentor records</p>
              <p className="mt-2 text-3xl font-semibold text-foreground">{applications.length}</p>
            </CardContent>
          </Card>
        </section>

        {isLoading ? (
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/95 p-6 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading mentor applications...
          </div>
        ) : null}

        {isError ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
            {(error as Error).message}
          </div>
        ) : null}

        {!isLoading && !isError ? (
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Users className="h-4 w-4 text-primary" />
              Review submissions
            </div>

            {applications.length ? (
              applications.map((application) => {
                const profile = Array.isArray(application.profiles) ? application.profiles[0] : application.profiles;

                return (
                  <Card key={application.id} className="border-border/70 bg-card/95">
                    <CardContent className="space-y-5 p-6">
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <h2 className="text-lg font-semibold text-foreground">
                            {profile?.name || application.expertise}
                          </h2>
                          <p className="mt-1 text-sm text-muted-foreground">{profile?.email || "No email available"}</p>
                        </div>
                        <Badge variant="outline">{application.approval_status}</Badge>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Expertise</p>
                          <p className="mt-2 text-sm text-foreground">{application.expertise}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Experience</p>
                          <p className="mt-2 text-sm text-foreground">{application.experience} years</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Session Price</p>
                          <p className="mt-2 text-sm text-foreground">${application.price}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Skills</p>
                          <p className="mt-2 text-sm text-foreground">{application.skills.join(", ")}</p>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-border/70 bg-background/40 p-4">
                        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Mentor bio</p>
                        <p className="mt-3 text-sm leading-7 text-foreground">{application.bio}</p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Button
                          disabled={updateMutation.isPending && updateMutation.variables?.mentorId === application.id}
                          onClick={() => updateMutation.mutate({ userId: application.user_id, mentorId: application.id, status: "approved" })}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          disabled={updateMutation.isPending && updateMutation.variables?.mentorId === application.id}
                          onClick={() => updateMutation.mutate({ userId: application.user_id, mentorId: application.id, status: "rejected" })}
                        >
                          Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-border/70 bg-card/70 p-8 text-center text-sm text-muted-foreground">
                No mentor applications found yet.
              </div>
            )}
          </section>
        ) : null}
      </main>
    </div>
  );
};

export default AdminDashboard;
