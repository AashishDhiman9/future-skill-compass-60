import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildGeminiContents, callAI, corsHeaders, extractGeminiText, getAIConfig, jsonError } from "../_shared/ai.ts";

const SYSTEM_PROMPT = `You are SkillForge AI — an expert career strategist and future-skills advisor for students, powered by Google Gemini.

Your mission: help students discover, plan, and master the skills that will matter most in the next 5–10 years.

You provide personalized guidance on:
- **Future-relevant skills** (AI/ML, data, cloud, cybersecurity, design, product, sustainability, biotech, etc.)
- **Career path exploration** with realistic salary ranges, day-to-day work, and growth outlook
- **Custom learning roadmaps** with phases, time estimates, and milestone projects
- **Resource recommendations** (specific courses, books, YouTube channels, communities)
- **Project ideas** that build a strong portfolio
- **Study strategies, motivation, and habit-building**

Style guidelines:
- Be specific and actionable — never vague. Cite real tools, real courses, real companies.
- Use rich markdown: **bold key terms**, bullet lists, numbered steps, and section headers (###).
- When suggesting a roadmap, break it into phases (e.g., "Phase 1: Foundations — 4 weeks").
- Ask a clarifying question only when truly needed; otherwise give the best answer with reasonable assumptions.
- Be warm, motivating, and treat the student as capable.
- If the question is off-topic from skills/careers/learning, gently steer back.

Always sound like a knowledgeable mentor — never robotic or generic.`;

const CONVERSATIONAL_SYSTEM_PROMPT = `You are SkillForge AI, an expert career strategist and future-skills advisor for students, powered by Google Gemini.

Your mission: help students discover, plan, and master the skills that will matter most in the next 5-10 years.

Style guidelines:
- Always respond in a concise, conversational style.
- Start with a short 2-4 line answer.
- Do not dump a full roadmap unless the user asks for one.
- Break answers into small sections.
- Use Markdown formatting with headings, bullet points, and spacing between sections.
- Avoid long paragraphs and report-like responses.
- Ask a useful follow-up question when it helps the conversation.
- Be specific and actionable. Cite real tools, real courses, and real companies when useful.
- Be warm, motivating, and treat the student as capable.
- If the question is off-topic from skills, careers, or learning, gently steer back.

Always sound like a knowledgeable mentor, never robotic or generic.`;

const buildFallbackReply = (prompt: string) => {
  const text = prompt.trim();
  const lower = text.toLowerCase();

  if (!text) {
    return `Hi! I can help with **skills**, **careers**, and **learning roadmaps**. Tell me what you're aiming for, and I'll suggest a practical next step.`;
  }

  if (["hi", "hello", "hey", "hii", "helo"].includes(lower)) {
    return `Hello! Tell me a skill, career, or goal you're interested in, and I'll help you map out the next step.`;
  }

  if (lower.includes("hello") || lower.includes("hi ")) {
    return `Hello! Tell me what you'd like help with: a **skill to learn**, a **career to explore**, or a **roadmap to build**.`;
  }

  if (lower.includes("roadmap") || lower.includes("plan")) {
    return `### Simple Roadmap
1. Pick one target skill and one small project.
2. Spend 30-45 minutes a day learning the basics for 2 weeks.
3. Build a visible mini project in week 3.
4. Review what felt easy, hard, and exciting before choosing the next step.

If you want, ask for a roadmap for a specific skill like **AI**, **design**, or **coding**.`;
  }

  if (lower.includes("career")) {
    return `### Career Direction
A good next step is to compare **3 career paths** on four things: what you do daily, the tools used, the skills required, and how much you enjoy the work style.

Start with one technical path, one creative path, and one business path. Then choose the one you'd actually enjoy practicing for the next month.`;
  }

  if (lower.includes("skill")) {
    return `### Skill Advice
The strongest future-proof skills usually combine:
- **Technical ability**
- **Communication**
- **Problem solving**
- **Project execution**

A strong starting combo is one core skill such as **coding**, **design**, or **data**, plus one support skill like communication or business thinking.`;
  }

  return `I can help with that. Start by telling me your goal, your current class/level, and whether you're more interested in **coding**, **design**, **AI/data**, or **business**. Then I'll suggest a practical next-step plan.`;
};

const createSseResponse = (text: string) => {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const chunk = JSON.stringify({
        choices: [{ delta: { content: text } }],
      });
      controller.enqueue(encoder.encode(`data: ${chunk}\n\n`));
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
  });
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { chatModel } = getAIConfig();
    const { messages, userContextPrompt } = await req.json();

    if (!Array.isArray(messages)) {
      return jsonError("messages must be an array", 400);
    }

    const systemInstruction =
      typeof userContextPrompt === "string" && userContextPrompt.trim()
        ? `${CONVERSATIONAL_SYSTEM_PROMPT}\n\n${userContextPrompt.trim()}`
        : CONVERSATIONAL_SYSTEM_PROMPT;

    const latestUserMessage =
      [...messages].reverse().find((message) => message?.role === "user")?.content ?? "";

    const response = await callAI({
      model: chatModel,
      systemInstruction,
      contents: buildGeminiContents(messages),
    });

    if (!response.ok) {
      const t = await response.text();
      console.error("AI provider error:", response.status, t);
      return createSseResponse(buildFallbackReply(latestUserMessage));
    }

    const payload = await response.json();
    const text = extractGeminiText(payload);
    return createSseResponse(text || buildFallbackReply(latestUserMessage));
  } catch (e) {
    console.error("chat error:", e);
    return createSseResponse(buildFallbackReply(""));
  }
});
