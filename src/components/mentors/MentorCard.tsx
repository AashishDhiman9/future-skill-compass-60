import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BriefcaseBusiness, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { MarketplaceMentor } from "@/lib/mentorMarketplace";

type MentorCardProps = {
  mentor: MarketplaceMentor;
};

const MentorCard = ({ mentor }: MentorCardProps) => {
  const navigate = useNavigate();

  const initials = mentor.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleViewDetails = () => {
    navigate(`/mentor-details?id=${mentor.id}`);
  };

  return (
    <Card className="h-full border-border/70 bg-card/95 shadow-none transition-all duration-200 hover:-translate-y-1 hover:border-primary/40">
      <CardContent className="flex h-full flex-col gap-5 p-5">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 rounded-2xl border border-border/80">
            <AvatarImage src={mentor.image} alt={mentor.name} className="object-cover" />
            <AvatarFallback className="rounded-2xl text-sm font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-foreground">{mentor.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{mentor.category}</p>
              </div>
              <div className="rounded-full border border-border/70 bg-background/70 px-3 py-1 text-sm font-medium text-foreground">
                ${mentor.price}
                <span className="ml-1 text-xs font-normal text-muted-foreground">/ session</span>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <BriefcaseBusiness className="h-4 w-4 text-primary" />
                {mentor.experience}+ years
              </span>
              {mentor.rating !== null ? (
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {mentor.rating.toFixed(1)} rating
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {mentor.expertise.map((skill) => (
            <Badge key={skill} variant="outline" className="rounded-full border-border/70 bg-background/60 px-3 py-1 text-xs text-muted-foreground">
              {skill}
            </Badge>
          ))}
        </div>

        <p className="flex-1 text-sm leading-6 text-muted-foreground">{mentor.bio}</p>

        <Button
          variant="outline"
          className="w-full justify-center border-border/70 bg-background/80"
          onClick={handleViewDetails}
        >
          View details
        </Button>
      </CardContent>
    </Card>
  );
};

export default MentorCard;
