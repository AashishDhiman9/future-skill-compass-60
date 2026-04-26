import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type MentorFilterState = {
  category: string;
  priceRange: string;
  experience: string;
};

type MentorFiltersProps = {
  categories: string[];
  filters: MentorFilterState;
  onFilterChange: (key: keyof MentorFilterState, value: string) => void;
};

const MentorFilters = ({ categories, filters, onFilterChange }: MentorFiltersProps) => {
  return (
    <section className="glass-card p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="w-full lg:max-w-[280px]">
          <label className="mb-2 block text-sm font-medium text-foreground">Skill category</label>
          <Select value={filters.category} onValueChange={(value) => onFilterChange("category", value)}>
            <SelectTrigger className="border-border/70 bg-background/80">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full lg:max-w-[220px]">
          <label className="mb-2 block text-sm font-medium text-foreground">Price range</label>
          <Select value={filters.priceRange} onValueChange={(value) => onFilterChange("priceRange", value)}>
            <SelectTrigger className="border-border/70 bg-background/80">
              <SelectValue placeholder="Any price" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any price</SelectItem>
              <SelectItem value="budget">Under $80</SelectItem>
              <SelectItem value="mid">$80 - $100</SelectItem>
              <SelectItem value="premium">Above $100</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full lg:max-w-[220px]">
          <label className="mb-2 block text-sm font-medium text-foreground">Experience</label>
          <Select value={filters.experience} onValueChange={(value) => onFilterChange("experience", value)}>
            <SelectTrigger className="border-border/70 bg-background/80">
              <SelectValue placeholder="Any level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any level</SelectItem>
              <SelectItem value="rising">0 - 5 years</SelectItem>
              <SelectItem value="experienced">6 - 8 years</SelectItem>
              <SelectItem value="senior">9+ years</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full lg:ml-auto lg:max-w-[220px]">
          <label className="mb-2 block text-sm font-medium text-foreground">Visible mentors</label>
          <Input
            value="Live filtering enabled"
            readOnly
            className="border-border/70 bg-background/60 text-muted-foreground"
          />
        </div>
      </div>
    </section>
  );
};

export default MentorFilters;
