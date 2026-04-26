import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import MentorCard from "@/components/mentors/MentorCard";
import MentorFilters, { type MentorFilterState } from "@/components/mentors/MentorFilters";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApp } from "@/context/AppContext";
import { getMentorListings } from "@/lib/mentorMarketplace";

const defaultFilters: MentorFilterState = {
  category: "all",
  priceRange: "all",
  experience: "all",
};

const normalizeCategory = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const matchesCategory = (mentor: { category: string; expertise: string[] }, category: string) => {
  if (category === "all") {
    return true;
  }

  const normalizedFilter = normalizeCategory(category);
  const haystack = [mentor.category, ...mentor.expertise]
    .map(normalizeCategory)
    .join(" ");

  return haystack.includes(normalizedFilter);
};

const matchesPriceRange = (price: number, priceRange: string) => {
  if (priceRange === "budget") return price < 80;
  if (priceRange === "mid") return price >= 80 && price <= 100;
  if (priceRange === "premium") return price > 100;
  return true;
};

const matchesExperience = (experience: number, level: string) => {
  if (level === "rising") return experience <= 5;
  if (level === "experienced") return experience >= 6 && experience <= 8;
  if (level === "senior") return experience >= 9;
  return true;
};

const Mentors = () => {
  const navigate = useNavigate();
  const { profile } = useApp();
  const [filters, setFilters] = useState<MentorFilterState>(defaultFilters);
  const { data: mentors = [], isLoading, isError } = useQuery({
    queryKey: ["mentor-listings"],
    queryFn: getMentorListings,
  });

  const filteredMentors = useMemo(() => {
    return mentors.filter((mentor) => {
      return (
        matchesCategory(mentor, filters.category) &&
        matchesPriceRange(mentor.price, filters.priceRange) &&
        matchesExperience(mentor.experience, filters.experience)
      );
    });
  }, [filters, mentors]);

  const mentorCategories = useMemo(
    () => Array.from(new Set(mentors.map((mentor) => mentor.category))),
    [mentors],
  );

  const startingPrice = useMemo(() => {
    if (!mentors.length) {
      return null;
    }

    return Math.min(...mentors.map((mentor) => mentor.price));
  }, [mentors]);

  const handleFilterChange = (key: keyof MentorFilterState, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-muted-foreground">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Mentor marketplace
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Learn from mentors who have already built what you want to build.
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
                Browse vetted experts across product, engineering, design, and data. Filter by skill area, price,
                and experience to find the right guide for your next leap.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => navigate(profile?.role === "mentor" ? "/mentor-dashboard" : "/join-as-mentor")}>
                  {profile?.role === "mentor" ? "Open Mentor Dashboard" : "Join as Mentor"}
                </Button>
              </div>
            </div>
            <div className="glass-card flex items-center justify-between gap-4 p-5">
              <div>
                <p className="text-sm text-muted-foreground">Available mentors</p>
                <p className="mt-1 text-3xl font-semibold text-foreground">{filteredMentors.length}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Starting from</p>
                <p className="mt-1 text-lg font-medium text-foreground">
                  {startingPrice !== null ? `$${startingPrice}/session` : "No mentors yet"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <MentorFilters categories={mentorCategories} filters={filters} onFilterChange={handleFilterChange} />

        {isLoading ? (
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="h-full border-border/70 bg-card/95">
                <CardContent className="space-y-5 p-5">
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-16 w-16 rounded-2xl" />
                    <div className="flex-1 space-y-3">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-24 rounded-full" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </section>
        ) : isError ? (
          <section className="glass-card flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
              <SearchX className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-foreground">Unable to load mentors</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Check your Supabase connection and make sure mentor records exist in the database.
            </p>
          </section>
        ) : filteredMentors.length > 0 ? (
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredMentors.map((mentor) => (
              <MentorCard key={mentor.id} mentor={mentor} />
            ))}
          </section>
        ) : (
          <section className="glass-card flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
              <SearchX className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-foreground">
              {mentors.length ? "No mentors match those filters" : "No mentors available yet"}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {mentors.length
                ? "Try widening the price range or selecting a broader experience level to see more mentors."
                : "Add approved mentor profiles in Supabase and they will appear here automatically."}
            </p>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Mentors;
