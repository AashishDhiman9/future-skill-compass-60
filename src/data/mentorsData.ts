export type Mentor = {
  id: string;
  name: string;
  category: string;
  expertise: string[];
  experience: number;
  rating: number;
  price: number;
  bio: string;
  image: string;
};

const createAvatar = (name: string, accent: string) => {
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
          <stop offset="0%" stop-color="#1f2937" />
          <stop offset="100%" stop-color="${accent}" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="28" fill="url(#bg)" />
      <circle cx="60" cy="46" r="22" fill="rgba(255,255,255,0.18)" />
      <path d="M28 100c7-18 23-28 32-28s25 10 32 28" fill="rgba(255,255,255,0.18)" />
      <text x="60" y="66" text-anchor="middle" font-size="28" font-family="Inter, Arial, sans-serif" font-weight="700" fill="#f8fafc">
        ${initials}
      </text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

export const mentors: Mentor[] = [
  {
    id: "mentor-1",
    name: "Aisha Khan",
    category: "Frontend Engineering",
    expertise: ["React", "Design Systems", "Accessibility"],
    experience: 8,
    rating: 4.9,
    price: 85,
    bio: "Helps product teams turn messy interfaces into fast, elegant user experiences with strong UX fundamentals.",
    image: createAvatar("Aisha Khan", "#5b8def"),
  },
  {
    id: "mentor-2",
    name: "Rohan Mehta",
    category: "Backend Engineering",
    expertise: ["Node.js", "System Design", "APIs"],
    experience: 10,
    rating: 4.8,
    price: 110,
    bio: "Specializes in scalable backend architecture, API reliability, and mentoring developers moving into senior roles.",
    image: createAvatar("Rohan Mehta", "#14b8a6"),
  },
  {
    id: "mentor-3",
    name: "Emily Carter",
    category: "Data Science",
    expertise: ["Python", "ML Fundamentals", "Analytics"],
    experience: 6,
    rating: 4.7,
    price: 72,
    bio: "Makes data science practical for working professionals through structured coaching and career-focused projects.",
    image: createAvatar("Emily Carter", "#f59e0b"),
  },
  {
    id: "mentor-4",
    name: "Daniel Park",
    category: "Product Management",
    expertise: ["Product Strategy", "Roadmaps", "Stakeholder Management"],
    experience: 9,
    rating: 4.9,
    price: 95,
    bio: "Supports aspiring PMs with product thinking, case interview prep, and leadership communication.",
    image: createAvatar("Daniel Park", "#8b5cf6"),
  },
  {
    id: "mentor-5",
    name: "Priya Nair",
    category: "UI/UX Design",
    expertise: ["Figma", "User Research", "Prototyping"],
    experience: 7,
    rating: 4.8,
    price: 78,
    bio: "Works with designers to strengthen portfolio storytelling, UX process clarity, and product craft.",
    image: createAvatar("Priya Nair", "#ec4899"),
  },
  {
    id: "mentor-6",
    name: "Marcus Lee",
    category: "DevOps & Cloud",
    expertise: ["AWS", "CI/CD", "Kubernetes"],
    experience: 11,
    rating: 4.9,
    price: 125,
    bio: "Guides engineers through cloud architecture, deployment pipelines, and production readiness with real-world patterns.",
    image: createAvatar("Marcus Lee", "#06b6d4"),
  },
];

export const mentorCategories = Array.from(new Set(mentors.map((mentor) => mentor.category)));
