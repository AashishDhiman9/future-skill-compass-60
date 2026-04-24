// Assessment edge function: generate dynamic interest-based questions OR
// produce skill recommendations from answers via Lovable AI structured output.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SKILL_CATEGORIES = [
  "Coding",
  "AI & ML",
  "Design",
  "Communication",
  "Business",
  "Data Science",
];

const MODEL = "google/gemini-2.5-flash";

async function callAI(body: unknown) {
  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");

  const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return resp;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { mode, interests = [], profile = {}, questions = [], answers = [] } =
      await req.json();

    if (mode === "generate") {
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
          type: "function",
          function: {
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
                              description: "Points (1-3 integers) for skills this option signals. Set 1-3 fields, omit the rest. NEVER leave all fields empty.",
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
        },
      ];

      const aiResp = await callAI({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "create_assessment" } },
      });

      if (!aiResp.ok) {
        const t = await aiResp.text();
        console.error("AI error (generate):", aiResp.status, t);
        if (aiResp.status === 429)
          return new Response(JSON.stringify({ error: "Rate limit, try again shortly." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        if (aiResp.status === 402)
          return new Response(
            JSON.stringify({ error: "AI credits exhausted. Add credits to continue." }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        return new Response(JSON.stringify({ error: "AI gateway error" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await aiResp.json();
      const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
      const parsed = args ? JSON.parse(args) : null;
      if (!parsed?.questions) {
        return new Response(JSON.stringify({ error: "AI returned no questions" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify(parsed), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (mode === "recommend") {
      // Compute scores deterministically from selected option indices.
      const scores: Record<string, number> = {};
      for (const c of SKILL_CATEGORIES) scores[c] = 0;
      (answers as number[]).forEach((optIdx, qIdx) => {
        const q = (questions as any[])[qIdx];
        const opt = q?.options?.[optIdx];
        if (!opt?.scores) return;
        for (const [k, v] of Object.entries(opt.scores)) {
          if (k in scores) scores[k] += Number(v) || 0;
        }
      });

      // Safety net: if AI returned empty scores, seed from interests so recs aren't degenerate.
      const totalPoints = Object.values(scores).reduce((a, b) => a + b, 0);
      if (totalPoints === 0) {
        const interestMap: Record<string, string[]> = {
          coding: ["Coding"], ai: ["AI & ML"], "ai & ml": ["AI & ML"],
          design: ["Design"], business: ["Business"], finance: ["Business", "Data Science"],
          communication: ["Communication"], robotics: ["Coding", "AI & ML"],
          "media & content": ["Design", "Communication"], science: ["Data Science"],
          "music & arts": ["Design"], languages: ["Communication"],
        };
        for (const it of (interests as string[])) {
          const mapped = interestMap[it.toLowerCase()] ?? [];
          for (const cat of mapped) scores[cat] = (scores[cat] ?? 0) + 5;
        }
      }

      const systemPrompt = `You are an elite career strategist for students. Given a student's interests, profile, and skill assessment scores, return precise, actionable recommendations. Be encouraging but specific. Use skill category names exactly as provided.`;
      const userPrompt = `Interests: ${(interests as string[]).join(", ") || "n/a"}
Class/Stream: ${profile.class || "n/a"} / ${profile.stream || "n/a"}
Skill assessment scores (higher = stronger affinity):
${Object.entries(scores).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

Generate the recommendation.`;

      const tools = [
        {
          type: "function",
          function: {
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
        },
      ];

      const aiResp = await callAI({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "give_recommendation" } },
      });

      if (!aiResp.ok) {
        const t = await aiResp.text();
        console.error("AI error (recommend):", aiResp.status, t);
        if (aiResp.status === 429)
          return new Response(JSON.stringify({ error: "Rate limit, try again shortly." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        if (aiResp.status === 402)
          return new Response(
            JSON.stringify({ error: "AI credits exhausted. Add credits to continue." }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        return new Response(JSON.stringify({ error: "AI gateway error" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const data = await aiResp.json();
      const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
      const recommendation = args ? JSON.parse(args) : null;
      if (!recommendation) {
        return new Response(JSON.stringify({ error: "AI returned no recommendation" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ scores, recommendation }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown mode" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("assess error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
