import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { callAI, corsHeaders, extractGeminiFunctionArgs, getAIConfig, jsonError } from "../_shared/ai.ts";

const SKILL_CATEGORIES = [
  "Coding",
  "AI & ML",
  "Design",
  "Communication",
  "Business",
  "Data Science",
];

type SkillCategory = (typeof SKILL_CATEGORIES)[number];

type AssessmentOption = {
  label: string;
  scores: Partial<Record<SkillCategory, number>>;
};

type AssessmentQuestion = {
  text: string;
  options: AssessmentOption[];
};

type Recommendation = {
  summary: string;
  top_skills: { name: string; priority: "High" | "Medium" | "Low"; reason: string; first_step: string }[];
  careers: { title: string; match_pct: number; why: string }[];
};

const INTEREST_TO_SKILLS: Record<string, SkillCategory[]> = {
  coding: ["Coding"],
  ai: ["AI & ML"],
  "ai & ml": ["AI & ML"],
  design: ["Design"],
  business: ["Business"],
  finance: ["Business", "Data Science"],
  communication: ["Communication"],
  robotics: ["Coding", "AI & ML"],
  "media & content": ["Design", "Communication"],
  science: ["Data Science"],
  "music & arts": ["Design"],
  languages: ["Communication"],
};

const DEFAULT_QUESTION_BANK: AssessmentQuestion[] = [
  {
    text: "Which project sounds most exciting to start this weekend?",
    options: [
      { label: "Build a small app or game", scores: { Coding: 3, "AI & ML": 1 } },
      { label: "Design a poster or interface mockup", scores: { Design: 3, Communication: 1 } },
      { label: "Plan a mini business idea and pitch it", scores: { Business: 3, Communication: 1 } },
      { label: "Analyze a dataset for patterns", scores: { "Data Science": 3, "AI & ML": 1 } },
    ],
  },
  {
    text: "When solving a problem, what do you usually do first?",
    options: [
      { label: "Break it into logical steps", scores: { Coding: 2, "Data Science": 1 } },
      { label: "Imagine a creative user experience", scores: { Design: 2, Communication: 1 } },
      { label: "Think about impact and outcomes", scores: { Business: 2, Communication: 1 } },
      { label: "Look for hidden patterns or signals", scores: { "AI & ML": 2, "Data Science": 1 } },
    ],
  },
  {
    text: "What role fits you best in a team challenge?",
    options: [
      { label: "The builder who makes things work", scores: { Coding: 3 } },
      { label: "The presenter who explains ideas clearly", scores: { Communication: 3 } },
      { label: "The strategist who organizes the plan", scores: { Business: 3 } },
      { label: "The researcher who tests ideas with evidence", scores: { "Data Science": 2, "AI & ML": 1 } },
    ],
  },
  {
    text: "Which class activity feels most natural to you?",
    options: [
      { label: "Writing code or automating a task", scores: { Coding: 3 } },
      { label: "Creating visuals or prototypes", scores: { Design: 3 } },
      { label: "Leading a discussion or debate", scores: { Communication: 3 } },
      { label: "Studying trends and making predictions", scores: { "Data Science": 2, Business: 1 } },
    ],
  },
  {
    text: "What kind of success feels most rewarding?",
    options: [
      { label: "A tool works exactly as intended", scores: { Coding: 2, "AI & ML": 1 } },
      { label: "People love using what I created", scores: { Design: 2, Communication: 1 } },
      { label: "An idea grows into a real opportunity", scores: { Business: 2, Communication: 1 } },
      { label: "I discover an insight others missed", scores: { "Data Science": 2, "AI & ML": 1 } },
    ],
  },
  {
    text: "Which learning style matches you best?",
    options: [
      { label: "Practice by building projects", scores: { Coding: 2, Design: 1 } },
      { label: "Explore concepts through experiments", scores: { "AI & ML": 2, "Data Science": 1 } },
      { label: "Discuss ideas and get feedback", scores: { Communication: 2, Business: 1 } },
      { label: "Mix visuals, notes, and examples", scores: { Design: 2, Communication: 1 } },
    ],
  },
  {
    text: "If given a new tech tool, what would you try first?",
    options: [
      { label: "Customize it and see how it works", scores: { Coding: 2, "AI & ML": 1 } },
      { label: "Use it to create something polished", scores: { Design: 2, Communication: 1 } },
      { label: "See how it could help a team or market", scores: { Business: 2, Communication: 1 } },
      { label: "Measure what results it can produce", scores: { "Data Science": 2, "AI & ML": 1 } },
    ],
  },
  {
    text: "Which challenge would you enjoy most?",
    options: [
      { label: "Fixing a bug that blocks progress", scores: { Coding: 3 } },
      { label: "Training a model to make better guesses", scores: { "AI & ML": 3 } },
      { label: "Turning a complex idea into a simple visual", scores: { Design: 2, Communication: 1 } },
      { label: "Choosing the best path from several options", scores: { Business: 2, "Data Science": 1 } },
    ],
  },
];

const PRIORITY_BY_INDEX: Array<"High" | "Medium" | "Low"> = ["High", "Medium", "Low"];

const careerMap: Record<SkillCategory, { title: string; why: string }[]> = {
  "Coding": [
    { title: "Software Developer", why: "You enjoy building systems and solving technical problems." },
    { title: "Full-Stack Engineer", why: "You can turn ideas into working products end to end." },
  ],
  "AI & ML": [
    { title: "AI Engineer", why: "You show strong curiosity for intelligent systems and experimentation." },
    { title: "Machine Learning Specialist", why: "You’re drawn to models, prediction, and optimization." },
  ],
  "Design": [
    { title: "UI/UX Designer", why: "You care about clarity, creativity, and user experience." },
    { title: "Product Designer", why: "You can blend visual thinking with practical problem solving." },
  ],
  "Communication": [
    { title: "Content Strategist", why: "You communicate clearly and shape ideas people understand." },
    { title: "Community Manager", why: "You naturally connect people and explain concepts well." },
  ],
  "Business": [
    { title: "Product Manager", why: "You think in terms of priorities, outcomes, and execution." },
    { title: "Startup Operator", why: "You’re motivated by strategy, coordination, and impact." },
  ],
  "Data Science": [
    { title: "Data Analyst", why: "You enjoy finding patterns and making evidence-based decisions." },
    { title: "Business Intelligence Analyst", why: "You can turn numbers into useful direction." },
  ],
};

const normalizeInterest = (value: string) => value.trim().toLowerCase();

const pickFocusSkills = (interests: string[]): SkillCategory[] => {
  const picked: SkillCategory[] = [];
  for (const interest of interests) {
    for (const skill of INTEREST_TO_SKILLS[normalizeInterest(interest)] ?? []) {
      if (!picked.includes(skill)) picked.push(skill);
    }
  }
  return picked;
};

const buildFallbackQuestions = (interests: string[]): AssessmentQuestion[] => {
  const focus = pickFocusSkills(interests);
  return DEFAULT_QUESTION_BANK.map((question, index) => {
    const emphasized = focus[index % Math.max(focus.length, 1)];
    if (!emphasized) return question;

    const options = question.options.map((option) => {
      if (option.scores[emphasized]) {
        return {
          ...option,
          scores: {
            ...option.scores,
            [emphasized]: Math.min(3, (option.scores[emphasized] ?? 0) + 1),
          },
        };
      }
      return option;
    });

    return { ...question, options };
  });
};

const computeScores = (questions: AssessmentQuestion[], answers: number[], interests: string[]) => {
  const scores: Record<SkillCategory, number> = {
    "Coding": 0,
    "AI & ML": 0,
    "Design": 0,
    "Communication": 0,
    "Business": 0,
    "Data Science": 0,
  };

  answers.forEach((optIdx, qIdx) => {
    const option = questions[qIdx]?.options?.[optIdx];
    if (!option?.scores) return;
    for (const [skill, value] of Object.entries(option.scores) as Array<[SkillCategory, number]>) {
      scores[skill] += Number(value) || 0;
    }
  });

  if (Object.values(scores).every((value) => value === 0)) {
    for (const interest of interests) {
      for (const skill of INTEREST_TO_SKILLS[normalizeInterest(interest)] ?? []) {
        scores[skill] += 5;
      }
    }
  }

  return scores;
};

const buildFallbackRecommendation = (
  scores: Record<SkillCategory, number>,
  interests: string[],
): Recommendation => {
  const sortedSkills = [...SKILL_CATEGORIES].sort((a, b) => scores[b] - scores[a]);
  const topSkills = sortedSkills.slice(0, 3).map((name, index) => ({
    name,
    priority: PRIORITY_BY_INDEX[index],
    reason:
      index === 0
        ? `${name} stands out as your strongest match based on how you prefer to think and work.`
        : `${name} complements your profile and can broaden the kind of projects you can take on.`,
    first_step:
      name === "Coding"
        ? "Build one small project and publish it on GitHub."
        : name === "AI & ML"
          ? "Try a beginner ML project using a public dataset."
          : name === "Design"
            ? "Redesign one app screen and explain your choices."
            : name === "Communication"
              ? "Write or present one idea each week for 4 weeks."
              : name === "Business"
                ? "Break down one startup or product and map its strategy."
                : "Analyze a simple dataset and present 3 insights.",
  }));

  const primary = topSkills[0]?.name ?? "Coding";
  const secondary = topSkills[1]?.name ?? "Communication";
  const interestText = interests.length ? ` Your interests in ${interests.slice(0, 3).join(", ")} reinforce that direction.` : "";

  const careers = [
    ...(careerMap[primary] ?? []),
    ...(careerMap[secondary] ?? []),
  ]
    .slice(0, 4)
    .map((career, index) => ({
      title: career.title,
      match_pct: Math.max(72, Math.min(96, 92 - index * 6)),
      why: career.why,
    }));

  return {
    summary: `Your responses suggest a strong fit for ${primary} with meaningful potential in ${secondary}.${interestText} A practical, project-based path will likely suit you best.`,
    top_skills: topSkills,
    careers,
  };
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { mode, interests = [], profile = {}, questions = [], answers = [] } =
      await req.json();

    if (mode === "generate") {
      const fallbackQuestions = buildFallbackQuestions(interests as string[]);

      // Build dynamic questions tailored to selected interests.
      const interestList = (interests as string[]).slice(0, 12).join(", ") || "general";
      const systemPrompt = `You are an expert career assessment designer. Build short, engaging multiple-choice questions that map to these skill categories: ${SKILL_CATEGORIES.join(", ")}.

Rules:
- Generate exactly 8 questions total.
- Each question must be relevant to the student's interests when possible.
- Each question has exactly 4 options.
- CRITICAL: Each option's "scores" object MUST be NON-EMPTY and award points to 1-3 of these EXACT category names: ${SKILL_CATEGORIES.map((c) => `"${c}"`).join(", ")}. Point values are integers 1-3. Never return an empty scores object.
- Across the 4 options of any question, the awarded categories should differ so each option clearly favors a different skill profile.
- Questions should test reasoning, creativity, problem-solving style, and preferences (not factual trivia).
- Keep question and option text concise (under 120 chars).`;

      const userPrompt = `Student interests: ${interestList}
Class/Stream context: ${profile.class || "n/a"} / ${profile.stream || "n/a"}

Generate the assessment.`;

      const tools = [
        {
          functionDeclarations: [
            {
              name: "create_assessment",
              description: "Return a tailored skill-mapping assessment.",
              parameters: {
                type: "object",
                properties: {
                  questions: {
                    type: "array",
                    minItems: 8,
                    maxItems: 8,
                    items: {
                      type: "object",
                      properties: {
                        text: { type: "string" },
                        options: {
                          type: "array",
                          minItems: 4,
                          maxItems: 4,
                          items: {
                            type: "object",
                            properties: {
                              label: { type: "string" },
                              scores: {
                                type: "object",
                                description: "Points (1-3 integers) for skills this option signals. Set 1-3 fields, omit the rest. Never leave all fields empty.",
                                properties: {
                                  "Coding": { type: "number" },
                                  "AI & ML": { type: "number" },
                                  "Design": { type: "number" },
                                  "Communication": { type: "number" },
                                  "Business": { type: "number" },
                                  "Data Science": { type: "number" },
                                },
                                additionalProperties: false,
                              },
                            },
                            required: ["label", "scores"],
                            additionalProperties: false,
                          },
                        },
                      },
                      required: ["text", "options"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["questions"],
                additionalProperties: false,
              },
            },
          ],
        },
      ];

      try {
        const { assessModel } = getAIConfig();
        const aiResp = await callAI({
          model: assessModel,
          systemInstruction: systemPrompt,
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          tools,
          toolConfig: {
            functionCallingConfig: {
              mode: "ANY",
              allowedFunctionNames: ["create_assessment"],
            },
          },
        });

        if (!aiResp.ok) {
          const t = await aiResp.text();
          throw new Error(`AI generate failed (${aiResp.status}): ${t}`);
        }

        const data = await aiResp.json();
        const parsed = extractGeminiFunctionArgs<{ questions: AssessmentQuestion[] }>(data);
        if (parsed?.questions?.length) {
          return new Response(JSON.stringify(parsed), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      } catch (error) {
        console.error("Falling back to built-in assessment generation:", error);
      }

      return new Response(JSON.stringify({ questions: fallbackQuestions }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (mode === "recommend") {
      const normalizedQuestions = ((questions as AssessmentQuestion[])?.length
        ? (questions as AssessmentQuestion[])
        : buildFallbackQuestions(interests as string[]));
      const scores = computeScores(normalizedQuestions, answers as number[], interests as string[]);

      const systemPrompt = `You are an elite career strategist for students. Given a student's interests, profile, and skill assessment scores, return precise, actionable recommendations. Be encouraging but specific. Use skill category names exactly as provided.`;
      const userPrompt = `Interests: ${(interests as string[]).join(", ") || "n/a"}
Class/Stream: ${profile.class || "n/a"} / ${profile.stream || "n/a"}
Skill assessment scores (higher = stronger affinity):
${Object.entries(scores).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

Generate the recommendation.`;

      const tools = [
        {
          functionDeclarations: [
            {
              name: "give_recommendation",
              description: "Top future skills + career suggestions for the student.",
              parameters: {
                type: "object",
                properties: {
                  summary: {
                    type: "string",
                    description: "2-3 sentence motivating overview of the student's profile.",
                  },
                  top_skills: {
                    type: "array",
                    minItems: 3,
                    maxItems: 3,
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", description: "One of the skill categories." },
                        priority: { type: "string", enum: ["High", "Medium", "Low"] },
                        reason: { type: "string", description: "Why this skill (1-2 sentences)." },
                        first_step: {
                          type: "string",
                          description: "Concrete next action (course, project, tool).",
                        },
                      },
                      required: ["name", "priority", "reason", "first_step"],
                      additionalProperties: false,
                    },
                  },
                  careers: {
                    type: "array",
                    minItems: 3,
                    maxItems: 5,
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        match_pct: { type: "number", description: "0-100 fit percentage." },
                        why: { type: "string" },
                      },
                      required: ["title", "match_pct", "why"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["summary", "top_skills", "careers"],
                additionalProperties: false,
              },
            },
          ],
        },
      ];

      try {
        const { assessModel } = getAIConfig();
        const aiResp = await callAI({
          model: assessModel,
          systemInstruction: systemPrompt,
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          tools,
          toolConfig: {
            functionCallingConfig: {
              mode: "ANY",
              allowedFunctionNames: ["give_recommendation"],
            },
          },
        });

        if (!aiResp.ok) {
          const t = await aiResp.text();
          throw new Error(`AI recommend failed (${aiResp.status}): ${t}`);
        }

        const data = await aiResp.json();
        const recommendation = extractGeminiFunctionArgs<Recommendation>(data);
        if (recommendation) {
          return new Response(JSON.stringify({ scores, recommendation }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      } catch (error) {
        console.error("Falling back to built-in recommendation generation:", error);
      }

      return new Response(JSON.stringify({ scores, recommendation: buildFallbackRecommendation(scores, interests as string[]) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return jsonError("Unknown mode", 400);
  } catch (e) {
    console.error("assess error:", e);
    return jsonError(e instanceof Error ? e.message : "Unknown error");
  }
});
