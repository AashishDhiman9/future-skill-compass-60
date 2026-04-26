import { supabase } from "@/integrations/supabase/client";

export type MarketplaceMentor = {
  id: string;
  userId: string;
  name: string;
  category: string;
  expertise: string[];
  experience: number;
  price: number;
  bio: string;
  image: string;
  rating: number | null;
};

type MentorListingRow = {
  approval_status: "pending" | "approved" | "rejected";
  id: string;
  user_id: string;
  expertise: string;
  experience: number;
  price: number | string;
  bio: string;
  skills: string[] | null;
  profiles:
    | {
        name: string | null;
        avatar_url: string | null;
      }
    | {
        name: string | null;
        avatar_url: string | null;
      }[]
    | null;
};

const createAvatar = (name: string, accent = "#2563eb") => {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="${accent}" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="28" fill="url(#bg)" />
      <circle cx="60" cy="44" r="22" fill="rgba(255,255,255,0.16)" />
      <path d="M28 98c8-17 23-28 32-28s24 11 32 28" fill="rgba(255,255,255,0.16)" />
      <text x="60" y="67" text-anchor="middle" font-size="28" font-family="Arial, sans-serif" font-weight="700" fill="#f8fafc">
        ${initials}
      </text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const normalizeProfile = (profiles: MentorListingRow["profiles"]) => {
  if (Array.isArray(profiles)) {
    return profiles[0] ?? null;
  }

  return profiles;
};

const mapMentor = (row: MentorListingRow): MarketplaceMentor => {
  const profile = normalizeProfile(row.profiles);
  const name = profile?.name?.trim() || "Mentor";

  return {
    id: row.id,
    userId: row.user_id,
    name,
    category: row.expertise,
    expertise: row.skills ?? [],
    experience: row.experience,
    price: Number(row.price),
    bio: row.bio,
    image: profile?.avatar_url || createAvatar(name),
    rating: null,
  };
};

export const getMentorListings = async (): Promise<MarketplaceMentor[]> => {
  const { data, error } = await supabase
    .from("mentors")
    .select("id,user_id,expertise,experience,price,bio,skills,approval_status,profiles!inner(name,avatar_url)")
    .eq("approval_status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return ((data ?? []) as MentorListingRow[]).map(mapMentor);
};

export const getMentorById = async (mentorId: string): Promise<MarketplaceMentor | null> => {
  const { data, error } = await supabase
    .from("mentors")
    .select("id,user_id,expertise,experience,price,bio,skills,approval_status,profiles!inner(name,avatar_url)")
    .eq("id", mentorId)
    .eq("approval_status", "approved")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapMentor(data as MentorListingRow) : null;
};
