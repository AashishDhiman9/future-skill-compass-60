import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Navigate, useNavigate } from "react-router-dom";
import { CalendarDays, Loader2, UserRound } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type MentorProfile = {
  id: string;
  approval_status: "pending" | "approved" | "rejected";
  bio: string;
  experience: number;
  expertise: string;
  price: number;
  skills: string[];
};

type MentorBooking = {
  id: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "cancelled";
  meet_link: string | null;
  user_profile:
    | {
        name: string | null;
        email: string | null;
        class: string | null;
        stream: string | null;
        interests: string[] | null;
      }
    | {
        name: string | null;
        email: string | null;
        class: string | null;
        stream: string | null;
        interests: string[] | null;
      }[]
    | null;
};

const MentorDashboard = () => {
  const { user, profile, refreshProfile } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: "",
    avatar_url: "",
    expertise: "",
    experience: "",
    price: "",
    bio: "",
    skills: "",
  });

  const { data: mentorProfile, isLoading } = useQuery({
    queryKey: ["mentor-dashboard-profile", user?.id],
    enabled: Boolean(user?.id && profile?.role === "mentor"),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentors")
        .select("id,approval_status,bio,experience,expertise,price,skills")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return data as MentorProfile | null;
    },
  });

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ["mentor-bookings", mentorProfile?.id],
    enabled: Boolean(mentorProfile?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id,date,time,status,meet_link,user_profile:profiles!bookings_user_id_fkey(name,email,class,stream,interests)")
        .eq("mentor_id", mentorProfile!.id)
        .order("date", { ascending: true });

      if (error) {
        throw error;
      }

      return (data ?? []) as MentorBooking[];
    },
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    setForm((current) => ({
      ...current,
      name: profile.name ?? "",
      avatar_url: profile.avatar_url ?? "",
    }));
  }, [profile]);

  useEffect(() => {
    if (!mentorProfile) {
      return;
    }

    setForm((current) => ({
      ...current,
      expertise: mentorProfile.expertise ?? "",
      experience: String(mentorProfile.experience ?? ""),
      price: String(mentorProfile.price ?? ""),
      bio: mentorProfile.bio ?? "",
      skills: (mentorProfile.skills ?? []).join(", "),
    }));
  }, [mentorProfile]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id || !mentorProfile?.id) {
        throw new Error("Mentor profile not found.");
      }

      const skills = form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          name: form.name.trim(),
          avatar_url: form.avatar_url.trim(),
        })
        .eq("user_id", user.id);

      if (profileError) {
        throw profileError;
      }

      const { error: mentorError } = await supabase
        .from("mentors")
        .update({
          expertise: form.expertise.trim(),
          experience: Number(form.experience),
          price: Number(form.price),
          bio: form.bio.trim(),
          skills,
        })
        .eq("id", mentorProfile.id);

      if (mentorError) {
        throw mentorError;
      }
    },
    onSuccess: async () => {
      await refreshProfile();
      await queryClient.invalidateQueries({ queryKey: ["mentor-dashboard-profile", user?.id] });
      toast({
        title: "Mentor profile updated",
        description: "Your public mentor profile has been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to save mentor profile",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const cancelBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", bookingId);

      if (error) {
        throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["mentor-bookings", mentorProfile?.id] });
      toast({
        title: "Meeting cancelled",
        description: "The session has been marked as cancelled.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to cancel meeting",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((current) => ({ ...current, avatar_url: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const normalizedBookings = useMemo(
    () =>
      bookings.map((booking) => ({
        ...booking,
        userProfile: Array.isArray(booking.user_profile) ? booking.user_profile[0] : booking.user_profile,
      })),
    [bookings],
  );

  if (profile?.role !== "mentor") {
    return <Navigate to="/join-as-mentor" replace />;
  }

  if (!isLoading && !mentorProfile) {
    return <Navigate to="/join-as-mentor" replace />;
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Mentor dashboard</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
              Manage your mentor profile, review student bookings, and keep confirmed sessions ready to join.
            </p>
          </div>
          <Card className="border-border/70 bg-card/95">
            <CardContent className="space-y-2 p-5">
              <p className="text-sm text-muted-foreground">Approval status</p>
              <p className="text-2xl font-semibold text-foreground">{mentorProfile?.approval_status ?? "Loading..."}</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Students can book you once your mentor profile is approved.
              </p>
            </CardContent>
          </Card>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
          <Card className="border-border/70 bg-card/95">
            <CardContent className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20 rounded-3xl border border-border/80">
                  <AvatarImage src={form.avatar_url} alt={form.name} className="object-cover" />
                  <AvatarFallback className="rounded-3xl text-lg font-semibold">
                    {form.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "M"}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Profile photo</p>
                  <Input type="file" accept="image/*" onChange={handlePhotoUpload} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Name</label>
                  <Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Expertise</label>
                  <Input value={form.expertise} onChange={(event) => setForm((current) => ({ ...current, expertise: event.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Experience</label>
                  <Input type="number" min="0" value={form.experience} onChange={(event) => setForm((current) => ({ ...current, experience: event.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Price per session</label>
                  <Input type="number" min="0" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Skills</label>
                <Input value={form.skills} onChange={(event) => setForm((current) => ({ ...current, skills: event.target.value }))} placeholder="React, Career guidance, System design" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Bio</label>
                <Textarea value={form.bio} onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))} rows={6} />
              </div>

              <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || isLoading}>
                {saveMutation.isPending ? "Saving..." : "Save mentor profile"}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/95">
            <CardContent className="space-y-5 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl border border-border/70 bg-background/80 p-3">
                  <CalendarDays className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Bookings</h2>
                  <p className="text-sm text-muted-foreground">See upcoming sessions and student details.</p>
                </div>
              </div>

              {bookingsLoading ? (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading bookings...
                </div>
              ) : normalizedBookings.length ? (
                <div className="space-y-4">
                  {normalizedBookings.map((booking) => (
                    <div key={booking.id} className="rounded-2xl border border-border/70 bg-background/50 p-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline">{booking.status}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(`${booking.date}T00:00:00`), "PPP")} at {booking.time.slice(0, 5)}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-medium text-foreground">{booking.userProfile?.name ?? "Student"}</p>
                            <p className="text-sm text-muted-foreground">{booking.userProfile?.email ?? "No email available"}</p>
                            <p className="text-xs text-muted-foreground">
                              {booking.userProfile?.class ? `Class ${booking.userProfile.class}` : "Class not provided"}
                              {booking.userProfile?.stream ? ` • ${booking.userProfile.stream}` : ""}
                            </p>
                            {booking.userProfile?.interests?.length ? (
                              <p className="text-xs text-muted-foreground">
                                Interests: {booking.userProfile.interests.join(", ")}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {booking.meet_link ? (
                            <Button type="button" variant="outline" onClick={() => window.open(booking.meet_link!, "_blank", "noopener,noreferrer")}>
                              Open Meet
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={booking.status === "cancelled" || cancelBookingMutation.isPending}
                            onClick={() => cancelBookingMutation.mutate(booking.id)}
                          >
                            Cancel meeting
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-border/70 bg-background/50 p-6 text-center">
                  <UserRound className="mx-auto h-8 w-8 text-muted-foreground" />
                  <p className="mt-3 text-sm font-medium text-foreground">No bookings yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">Once students book confirmed sessions, they will appear here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={() => navigate("/mentors")}>
            View public marketplace
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MentorDashboard;
