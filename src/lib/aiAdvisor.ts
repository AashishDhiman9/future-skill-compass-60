import type { Recommendation } from "@/context/AppContext";

type ProfileLike = {
  name: string;
  class: string;
  stream: string;
  interests: string[];
  skill_scores: Record<string, number>;
  recommendations: Recommendation | null;
  assessment_complete: boolean;
} | null;

type GoalLike = {
  title: string;
  targetMonths: number;
  progress: number;
} | null;

export interface AdvisorUserContext {
  name: string;
  interests: string[];
  selectedSkills: string[];
  assessmentResults: string[];
  progress: string[];
  goals: string[];
}

type GetUserContextArgs = {
  profile: ProfileLike;
  assessmentScores: Record<string, number>;
  completedSkills: string[];
  goal: GoalLike;
};

const formatScoreSummary = (scores: Record<string, number>) =>
  Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .map(([skill, score]) => `${skill}: ${score}`);

export const getUserContext = ({
  profile,
  assessmentScores,
  completedSkills,
  goal,
}: GetUserContextArgs): AdvisorUserContext | null => {
  if (!profile && !goal && completedSkills.length === 0) {
    return null;
  }

  const scores = Object.keys(assessmentScores).length
    ? assessmentScores
    : profile?.skill_scores ?? {};
  const recommendedSkills =
    profile?.recommendations?.top_skills?.map((skill) => skill.name) ?? [];
  const strongestSkills = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([skill]) => skill);
  const weakestSkills = Object.entries(scores)
    .sort(([, a], [, b]) => a - b)
    .slice(0, 2)
    .map(([skill]) => skill);

  const selectedSkills = [...new Set([...recommendedSkills, ...strongestSkills])];
  const assessmentResults = profile?.assessment_complete
    ? [
        ...(profile?.recommendations?.summary
          ? [profile.recommendations.summary]
          : []),
        ...formatScoreSummary(scores),
      ]
    : ["Assessment not completed yet."];

  const progress = [
    completedSkills.length
      ? `Completed skills: ${completedSkills.join(", ")}`
      : "No completed skills yet.",
    strongestSkills.length
      ? `Strongest areas: ${strongestSkills.join(", ")}`
      : "Strongest areas not available yet.",
    weakestSkills.length
      ? `Weak areas to improve: ${weakestSkills.join(", ")}`
      : "Weak areas not available yet.",
  ];

  const goals = goal
    ? [`${goal.title} (${goal.progress}% complete, target ${goal.targetMonths} months)`]
    : ["No active goal set."];

  return {
    name: profile?.name || "Student",
    interests: profile?.interests ?? [],
    selectedSkills,
    assessmentResults,
    progress,
    goals,
  };
};

export const generateAIPrompt = (
  userData: AdvisorUserContext | null,
  userMessage: string,
) => {
  if (!userData) {
    return `You are a smart AI career mentor for students.

The user's profile data is not available right now, so respond helpfully using general guidance.

Always respond in a concise, conversational style.
Rules:
- Start with a short 2-4 line answer.
- Do not dump a full roadmap unless the user asks for one.
- Break answers into small sections.
- Ask one helpful follow-up question when useful.
- Use Markdown formatting with headings and bullet points.
- Avoid long paragraphs.

User Question:
${userMessage}`;
  }

  return `You are a smart AI career mentor.

Always respond in a concise, conversational style.
Rules:
- Start with a short 2-4 line answer.
- Do not dump a full roadmap unless the user asks for one.
- Break answers into small sections.
- Ask one helpful follow-up question when useful.
- Use Markdown formatting:
  - ## or ### headings
  - bullet points
  - spacing between sections
- Avoid long paragraphs.

User Profile:
Name: ${userData.name}
Interests: ${userData.interests.join(", ") || "Not provided"}
Skills: ${userData.selectedSkills.join(", ") || "Not provided"}
Assessment Results: ${userData.assessmentResults.join(" | ")}
Progress: ${userData.progress.join(" | ")}
Goals: ${userData.goals.join(" | ")}

Always give personalized advice based on this data.
Refer to the user's interests.
Suggest next skills based on progress.
Identify weaker areas when relevant.
Suggest roadmap improvements and career paths when helpful.
If the profile is incomplete, make reasonable assumptions and say so briefly.

User Question:
${userMessage}`;
};
