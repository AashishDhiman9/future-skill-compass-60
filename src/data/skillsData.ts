// Skill categories and assessment data

export interface Question {
  id: number;
  text: string;
  options: { label: string; scores: Record<string, number> }[];
}

export interface SkillCategory {
  name: string;
  icon: string;
  color: string;
  description: string;
}

export interface Career {
  title: string;
  description: string;
  skills: string[];
  salary: string;
  demand: "High" | "Medium" | "Low";
  icon: string;
}

export interface RoadmapStep {
  level: string;
  title: string;
  duration: string;
  milestones: string[];
}

export interface Resource {
  title: string;
  platform: string;
  url: string;
  type: "course" | "tool" | "book";
  skill: string;
}

export const skillCategories: SkillCategory[] = [
  { name: "Coding", icon: "Code2", color: "hsl(190 95% 55%)", description: "Programming & software development" },
  { name: "AI & ML", icon: "Brain", color: "hsl(260 60% 55%)", description: "Artificial intelligence & machine learning" },
  { name: "Design", icon: "Palette", color: "hsl(330 70% 55%)", description: "UI/UX & visual design" },
  { name: "Communication", icon: "MessageSquare", color: "hsl(150 80% 50%)", description: "Public speaking & writing" },
  { name: "Business", icon: "TrendingUp", color: "hsl(40 90% 55%)", description: "Entrepreneurship & management" },
  { name: "Data Science", icon: "BarChart3", color: "hsl(210 80% 55%)", description: "Analytics & data visualization" },
];

export const questions: Question[] = [
  {
    id: 1,
    text: "When faced with a problem, what's your first instinct?",
    options: [
      { label: "Write a script or program to solve it", scores: { Coding: 3, "AI & ML": 2, "Data Science": 1 } },
      { label: "Sketch out ideas visually", scores: { Design: 3, Communication: 1 } },
      { label: "Analyze data to find patterns", scores: { "Data Science": 3, "AI & ML": 2, Business: 1 } },
      { label: "Discuss with others to brainstorm", scores: { Communication: 3, Business: 2 } },
    ],
  },
  {
    id: 2,
    text: "Which activity excites you the most?",
    options: [
      { label: "Building websites or apps", scores: { Coding: 3, Design: 1 } },
      { label: "Training AI models or automating tasks", scores: { "AI & ML": 3, Coding: 2 } },
      { label: "Creating beautiful designs or animations", scores: { Design: 3 } },
      { label: "Leading a team or starting a project", scores: { Business: 3, Communication: 2 } },
    ],
  },
  {
    id: 3,
    text: "What type of content do you consume most?",
    options: [
      { label: "Tech tutorials and coding challenges", scores: { Coding: 3, "AI & ML": 1 } },
      { label: "Design inspiration and art", scores: { Design: 3 } },
      { label: "Business podcasts and case studies", scores: { Business: 3, Communication: 1 } },
      { label: "Science documentaries and research papers", scores: { "Data Science": 3, "AI & ML": 2 } },
    ],
  },
  {
    id: 4,
    text: "How do you prefer to present your ideas?",
    options: [
      { label: "With working prototypes or demos", scores: { Coding: 2, Design: 2 } },
      { label: "Through data visualizations and charts", scores: { "Data Science": 3, Business: 1 } },
      { label: "By speaking or writing persuasively", scores: { Communication: 3, Business: 1 } },
      { label: "Using AI-generated insights", scores: { "AI & ML": 3, "Data Science": 1 } },
    ],
  },
  {
    id: 5,
    text: "Which school subject do you enjoy most?",
    options: [
      { label: "Computer Science / IT", scores: { Coding: 3, "AI & ML": 2 } },
      { label: "Mathematics / Statistics", scores: { "Data Science": 3, "AI & ML": 2 } },
      { label: "Art / Media Studies", scores: { Design: 3, Communication: 1 } },
      { label: "Economics / Business Studies", scores: { Business: 3, Communication: 1 } },
    ],
  },
  {
    id: 6,
    text: "What's your dream work environment?",
    options: [
      { label: "A tech startup building products", scores: { Coding: 2, Business: 2, "AI & ML": 1 } },
      { label: "A creative agency or design studio", scores: { Design: 3, Communication: 1 } },
      { label: "A research lab or university", scores: { "AI & ML": 2, "Data Science": 3 } },
      { label: "A consulting firm or corporate office", scores: { Business: 3, Communication: 2 } },
    ],
  },
  {
    id: 7,
    text: "Which tool would you most like to master?",
    options: [
      { label: "VS Code / GitHub", scores: { Coding: 3 } },
      { label: "Figma / Adobe Suite", scores: { Design: 3 } },
      { label: "Python / Jupyter Notebooks", scores: { "Data Science": 2, "AI & ML": 3 } },
      { label: "Excel / PowerBI / Tableau", scores: { "Data Science": 3, Business: 2 } },
    ],
  },
  {
    id: 8,
    text: "What impact do you want to make?",
    options: [
      { label: "Build technology that millions use", scores: { Coding: 3, "AI & ML": 1 } },
      { label: "Create experiences that delight people", scores: { Design: 3, Communication: 1 } },
      { label: "Solve complex problems with data", scores: { "Data Science": 3, "AI & ML": 2 } },
      { label: "Lead organizations and drive growth", scores: { Business: 3, Communication: 2 } },
    ],
  },
];

export const careers: Career[] = [
  {
    title: "Full-Stack Developer",
    description: "Build complete web applications from frontend to backend. High demand across all industries.",
    skills: ["Coding", "Design"],
    salary: "$70K - $150K",
    demand: "High",
    icon: "Code2",
  },
  {
    title: "AI/ML Engineer",
    description: "Design and deploy machine learning models. One of the fastest-growing fields.",
    skills: ["AI & ML", "Coding", "Data Science"],
    salary: "$90K - $180K",
    demand: "High",
    icon: "Brain",
  },
  {
    title: "UI/UX Designer",
    description: "Create intuitive, beautiful digital experiences. Essential for every tech company.",
    skills: ["Design", "Communication"],
    salary: "$60K - $130K",
    demand: "High",
    icon: "Palette",
  },
  {
    title: "Data Scientist",
    description: "Extract insights from complex datasets. Drive data-informed decisions.",
    skills: ["Data Science", "AI & ML", "Coding"],
    salary: "$80K - $160K",
    demand: "High",
    icon: "BarChart3",
  },
  {
    title: "Product Manager",
    description: "Bridge business, design, and engineering. Lead product strategy and execution.",
    skills: ["Business", "Communication", "Design"],
    salary: "$85K - $170K",
    demand: "Medium",
    icon: "TrendingUp",
  },
  {
    title: "Digital Marketing Specialist",
    description: "Grow brands through digital channels. Combine creativity with analytics.",
    skills: ["Communication", "Business", "Data Science"],
    salary: "$50K - $110K",
    demand: "Medium",
    icon: "MessageSquare",
  },
];

export const roadmaps: Record<string, RoadmapStep[]> = {
  Coding: [
    { level: "Beginner", title: "Foundations", duration: "0-3 months", milestones: ["HTML/CSS basics", "JavaScript fundamentals", "First static website", "Git & GitHub"] },
    { level: "Intermediate", title: "Building Apps", duration: "3-6 months", milestones: ["React or Vue.js", "Node.js & APIs", "Database basics (SQL)", "Deploy first app"] },
    { level: "Advanced", title: "Professional", duration: "6-12 months", milestones: ["System design", "Testing & CI/CD", "Cloud services (AWS)", "Open source contribution"] },
  ],
  "AI & ML": [
    { level: "Beginner", title: "Foundations", duration: "0-3 months", milestones: ["Python programming", "Math fundamentals", "Intro to ML concepts", "NumPy & Pandas"] },
    { level: "Intermediate", title: "Building Models", duration: "3-8 months", milestones: ["Scikit-learn", "Neural networks", "TensorFlow / PyTorch", "First ML project"] },
    { level: "Advanced", title: "Specialization", duration: "8-14 months", milestones: ["NLP or Computer Vision", "MLOps & deployment", "Research papers", "Kaggle competitions"] },
  ],
  Design: [
    { level: "Beginner", title: "Foundations", duration: "0-2 months", milestones: ["Design principles", "Color theory & typography", "Figma basics", "First UI design"] },
    { level: "Intermediate", title: "Craft", duration: "2-6 months", milestones: ["User research methods", "Wireframing & prototyping", "Design systems", "Portfolio project"] },
    { level: "Advanced", title: "Professional", duration: "6-10 months", milestones: ["Motion design", "Advanced interactions", "Design leadership", "Client projects"] },
  ],
  Communication: [
    { level: "Beginner", title: "Foundations", duration: "0-2 months", milestones: ["Public speaking basics", "Writing fundamentals", "Active listening", "Presentation skills"] },
    { level: "Intermediate", title: "Influence", duration: "2-5 months", milestones: ["Storytelling techniques", "Negotiation skills", "Content creation", "Social media presence"] },
    { level: "Advanced", title: "Leadership", duration: "5-9 months", milestones: ["Executive communication", "Crisis communication", "Thought leadership", "Mentoring others"] },
  ],
  Business: [
    { level: "Beginner", title: "Foundations", duration: "0-3 months", milestones: ["Business model canvas", "Market research basics", "Financial literacy", "Lean startup methodology"] },
    { level: "Intermediate", title: "Strategy", duration: "3-7 months", milestones: ["Growth strategies", "Product-market fit", "Team management", "Pitch deck creation"] },
    { level: "Advanced", title: "Leadership", duration: "7-12 months", milestones: ["Fundraising", "Scaling operations", "Strategic partnerships", "Board management"] },
  ],
  "Data Science": [
    { level: "Beginner", title: "Foundations", duration: "0-3 months", milestones: ["Statistics basics", "Python for data", "SQL queries", "Data cleaning"] },
    { level: "Intermediate", title: "Analysis", duration: "3-7 months", milestones: ["Data visualization", "Hypothesis testing", "Feature engineering", "Dashboard creation"] },
    { level: "Advanced", title: "Expert", duration: "7-12 months", milestones: ["Big data tools", "A/B testing", "Predictive modeling", "Data strategy"] },
  ],
};

export const resources: Resource[] = [
  { title: "The Odin Project", platform: "Free", url: "https://www.theodinproject.com", type: "course", skill: "Coding" },
  { title: "freeCodeCamp", platform: "Free", url: "https://www.freecodecamp.org", type: "course", skill: "Coding" },
  { title: "CS50 by Harvard", platform: "edX", url: "https://cs50.harvard.edu", type: "course", skill: "Coding" },
  { title: "Fast.ai", platform: "Free", url: "https://www.fast.ai", type: "course", skill: "AI & ML" },
  { title: "Andrew Ng ML Course", platform: "Coursera", url: "https://www.coursera.org/learn/machine-learning", type: "course", skill: "AI & ML" },
  { title: "Google UX Design Certificate", platform: "Coursera", url: "https://www.coursera.org/professional-certificates/google-ux-design", type: "course", skill: "Design" },
  { title: "Refactoring UI", platform: "Book", url: "https://www.refactoringui.com", type: "book", skill: "Design" },
  { title: "Khan Academy Statistics", platform: "Free", url: "https://www.khanacademy.org/math/statistics-probability", type: "course", skill: "Data Science" },
  { title: "Kaggle Learn", platform: "Free", url: "https://www.kaggle.com/learn", type: "course", skill: "Data Science" },
  { title: "Toastmasters", platform: "Organization", url: "https://www.toastmasters.org", type: "tool", skill: "Communication" },
  { title: "Y Combinator Startup School", platform: "Free", url: "https://www.startupschool.org", type: "course", skill: "Business" },
  { title: "Figma", platform: "Tool", url: "https://www.figma.com", type: "tool", skill: "Design" },
  { title: "GitHub", platform: "Tool", url: "https://github.com", type: "tool", skill: "Coding" },
  { title: "Jupyter Notebooks", platform: "Tool", url: "https://jupyter.org", type: "tool", skill: "Data Science" },
];
