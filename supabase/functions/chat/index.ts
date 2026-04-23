import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages must be an array" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds to your Lovable workspace." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
