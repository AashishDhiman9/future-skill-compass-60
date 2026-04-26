import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format, parse } from "date-fns";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, CalendarDays, CircleCheckBig, Sparkles, Star } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { sendBookingConfirmationEmail } from "@/lib/emailjs";
import { generateMeetLink } from "@/lib/meetLinks";
import { getMentorAvailability } from "@/lib/mentorAvailability";
import { getMentorById } from "@/lib/mentorMarketplace";

const MentorDetails = () => {
  const { user } = useApp();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [confirmedMeetLink, setConfirmedMeetLink] = useState<string | null>(null);

  const mentorId = new URLSearchParams(location.search).get("id");
  const { data: mentor, isLoading } = useQuery({
    queryKey: ["mentor-details", mentorId],
    queryFn: () => getMentorById(mentorId ?? ""),
    enabled: Boolean(mentorId),
  });
  const availability = getMentorAvailability();
  const selectedAvailabilityDay = useMemo(
    () => availability.find((day) => day.date === selectedDate) ?? null,
    [availability, selectedDate],
  );

  const bookSessionMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) {
        throw new Error("You need to be signed in to book a mentor session.");
      }

      if (!mentor?.id || !selectedDate || !selectedTime) {
        throw new Error("Please choose a date and time before booking.");
      }

      const normalizedTime = format(parse(selectedTime, "h:mm a", new Date()), "HH:mm:ss");

      const { data, error } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          mentor_id: mentor.id,
          date: selectedDate,
          time: normalizedTime,
          status: "pending",
        })
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      return data.id;
    },
    onSuccess: (bookingId) => {
      setCreatedBookingId(bookingId);
      toast({
        title: "Booking request created",
        description: "Your mentor session was saved as pending. You can now complete the simulated payment.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to book session",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSelectSlot = (date: string, time: string) => {
    setSelectedDate(date);
    setSelectedTime(time);
    setCreatedBookingId(null);
    setConfirmedMeetLink(null);
  };

  const handleBookSession = () => {
    bookSessionMutation.mutate();
  };

  const confirmPaymentMutation = useMutation({
    mutationFn: async () => {
      if (!createdBookingId) {
        throw new Error("Create a booking before confirming payment.");
      }

      if (!selectedDate || !selectedTime) {
        throw new Error("Choose a valid session slot before confirming payment.");
      }

      const meetLink = generateMeetLink();

      const { error } = await supabase
        .from("bookings")
        .update({ status: "confirmed", meet_link: meetLink })
        .eq("id", createdBookingId);

      if (error) {
        throw error;
      }

      const formattedDate = format(new Date(`${selectedDate}T00:00:00`), "PPP");
      const studentName =
        user?.user_metadata?.name ||
        user?.user_metadata?.full_name ||
        user?.email?.split("@")[0] ||
        "Student";

      try {
        await sendBookingConfirmationEmail({
          toEmail: user?.email ?? "",
          studentName: String(studentName),
          mentorName: mentor.name,
          sessionDate: formattedDate,
          sessionTime: selectedTime,
          meetLink,
        });

        return {
          meetLink,
          emailStatus: "sent" as const,
        };
      } catch (emailError) {
        console.error("Failed to send booking confirmation email:", emailError);

        return {
          meetLink,
          emailStatus: "failed" as const,
        };
      }
    },
    onSuccess: ({ meetLink, emailStatus }) => {
      setConfirmedMeetLink(meetLink);

      if (emailStatus === "sent") {
        toast({
          title: "Payment confirmed",
          description: "Your booking is confirmed, your Meet link is ready, and the email has been sent.",
        });
        return;
      }

      toast({
        title: "Payment confirmed",
        description: "Your booking is confirmed and your Meet link is ready. Email delivery needs EmailJS configuration.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to confirm payment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleConfirmPayment = () => {
    confirmPaymentMutation.mutate();
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-4xl space-y-6">
          <Button variant="ghost" className="gap-2 px-0" onClick={() => navigate("/mentors")}>
            <ArrowLeft className="h-4 w-4" />
            Back to mentors
          </Button>

          <Card className="border-border/70 bg-card/95">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Skeleton className="h-24 w-24 rounded-3xl" />
                <div className="flex-1 space-y-4">
                  <Skeleton className="h-8 w-56" />
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-44" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </div>
                </div>
              </div>
              <Skeleton className="h-28 w-full" />
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (!mentor) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-3xl space-y-6">
          <Button variant="ghost" className="gap-2 px-0" onClick={() => navigate("/mentors")}>
            <ArrowLeft className="h-4 w-4" />
            Back to mentors
          </Button>

          <Card className="border-border/70 bg-card/95">
            <CardContent className="p-6">
              <h1 className="text-2xl font-semibold text-foreground">Mentor not found</h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The mentor you are looking for could not be found. Please return to the mentor marketplace and try again.
              </p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  const initials = mentor.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <Button variant="ghost" className="gap-2 px-0" onClick={() => navigate("/mentors")}>
          <ArrowLeft className="h-4 w-4" />
          Back to mentors
        </Button>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <Card className="border-border/70 bg-card/95">
              <CardContent className="space-y-6 p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <Avatar className="h-24 w-24 rounded-3xl border border-border/80">
                    <AvatarImage src={mentor.image} alt={mentor.name} className="object-cover" />
                    <AvatarFallback className="rounded-3xl text-lg font-semibold">{initials}</AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1 space-y-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                          <Sparkles className="h-3.5 w-3.5 text-primary" />
                          Mentor profile
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{mentor.name}</h1>
                        <p className="mt-2 text-base text-muted-foreground">{mentor.category}</p>
                      </div>
                      <div className="rounded-full border border-border/70 bg-background/70 px-4 py-2 text-sm font-medium text-foreground">
                        ${mentor.price}
                        <span className="ml-1 text-xs font-normal text-muted-foreground">/ session</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <BriefcaseBusiness className="h-4 w-4 text-primary" />
                        {mentor.experience}+ years experience
                      </span>
                      {mentor.rating !== null ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {mentor.rating.toFixed(1)} mentor rating
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1.5">
                        <CircleCheckBig className="h-4 w-4 text-emerald-500" />
                        Responds within 24 hours
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {mentor.expertise.map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="rounded-full border-border/70 bg-background/60 px-3 py-1 text-xs text-muted-foreground"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Focus area</p>
                    <p className="mt-2 text-sm font-medium text-foreground">{mentor.category}</p>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Session price</p>
                    <p className="mt-2 text-sm font-medium text-foreground">${mentor.price}</p>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Availability</p>
                    <p className="mt-2 text-sm font-medium text-foreground">{availability[0]?.slots.length ?? 0} slots per day</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-foreground">About this mentor</h2>
                  <p className="text-sm leading-7 text-muted-foreground">{mentor.bio}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/70 bg-card/95">
              <CardContent className="space-y-5 p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl border border-border/70 bg-background/80 p-3">
                    <CalendarDays className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Available time slots</h2>
                    <p className="text-sm text-muted-foreground">Choose from the next open session windows.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {availability.map((day) => (
                    <div key={day.date} className="rounded-2xl border border-border/70 bg-background/50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">{day.label}</p>
                        <span className="text-xs text-muted-foreground">{day.slots.length} slots</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {day.slots.map((slot) => (
                          <Button
                            key={`${day.date}-${slot}`}
                            type="button"
                            variant={selectedDate === day.date && selectedTime === slot ? "default" : "outline"}
                            className="rounded-full border-border/70 bg-card px-3 py-1.5 text-xs"
                            onClick={() => handleSelectSlot(day.date, slot)}
                          >
                            {slot}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-border/70 bg-card/95">
              <CardContent className="space-y-5 p-6">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Book a session</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Start a 1:1 session request with this mentor. New bookings are saved as pending until payment and confirmation are completed.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                  <p className="text-sm text-muted-foreground">What you can expect</p>
                  <div className="mt-3 space-y-3 text-sm text-foreground">
                    <div className="flex items-start gap-2">
                      <CircleCheckBig className="mt-0.5 h-4 w-4 text-emerald-500" />
                      <span>Live guidance tailored to your goals and current skill level.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CircleCheckBig className="mt-0.5 h-4 w-4 text-emerald-500" />
                      <span>Actionable next steps after each call.</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CircleCheckBig className="mt-0.5 h-4 w-4 text-emerald-500" />
                      <span>Google Meet link and confirmation flow will be connected in the next steps.</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-dashed border-border/70 bg-background/40 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Selected slot</p>
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {selectedAvailabilityDay && selectedTime
                      ? `${selectedAvailabilityDay.label} at ${selectedTime}`
                      : "Choose a time slot to continue"}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {confirmedMeetLink
                      ? "Session confirmed. Your Meet link is ready below."
                      : createdBookingId
                        ? "Pending booking created. Complete payment to confirm this session."
                        : "Selecting a slot and booking will create a pending session first."}
                  </p>
                </div>

                {confirmedMeetLink ? (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Google Meet link</p>
                    <a
                      href={confirmedMeetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 block break-all text-sm font-medium text-primary hover:underline"
                    >
                      {confirmedMeetLink}
                    </a>
                  </div>
                ) : null}

                <Button
                  className="w-full"
                  size="lg"
                  disabled={!selectedDate || !selectedTime || bookSessionMutation.isPending}
                  onClick={handleBookSession}
                >
                  {bookSessionMutation.isPending ? "Creating booking..." : "Book Session"}
                </Button>

                <Button
                  className="w-full"
                  size="lg"
                  variant="secondary"
                  disabled={!createdBookingId || !!confirmedMeetLink || confirmPaymentMutation.isPending}
                  onClick={handleConfirmPayment}
                >
                  {confirmPaymentMutation.isPending ? "Confirming payment..." : "Pay & Confirm"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MentorDetails;
