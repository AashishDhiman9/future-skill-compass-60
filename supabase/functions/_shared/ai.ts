export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export type AIConfig = {
  apiKey: string;
  baseUrl: string;
  chatModel: string;
  assessModel: string;
};

export type ChatMessage = {
  role: "system" | "user" | "assistant" | "model";
  content: string;
};

export type GeminiPart = {
  text?: string;
  functionCall?: {
    name?: string;
    args?: unknown;
  };
};

export type GeminiContent = {
  role: "user" | "model";
  parts: GeminiPart[];
};

export type GeminiFunctionDeclaration = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
};

export type GeminiRequest = {
  model: string;
  contents: GeminiContent[];
  systemInstruction?: string;
  tools?: Array<{ functionDeclarations: GeminiFunctionDeclaration[] }>;
  toolConfig?: {
    functionCallingConfig?: {
      mode?: "AUTO" | "ANY" | "NONE";
      allowedFunctionNames?: string[];
    };
  };
  generationConfig?: Record<string, unknown>;
};

const GEMINI_MODEL_FALLBACKS = [
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
];

const normalizeGeminiModel = (value: string | undefined, fallback: string) => {
  const model = (value ?? "").trim().replace(/^models\//, "");
  if (!model) return fallback;
  if (
    model.startsWith("gemini") ||
    model.startsWith("learnlm")
  ) {
    return model;
  }
  return fallback;
};

export const getAIConfig = (): AIConfig => {
  const apiKey =
    Deno.env.get("GEMINI_API_KEY") ??
    Deno.env.get("AI_API_KEY") ??
    Deno.env.get("GOOGLE_API_KEY");
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

  return {
    apiKey,
    baseUrl: Deno.env.get("GEMINI_BASE_URL") ?? Deno.env.get("AI_BASE_URL") ?? "https://generativelanguage.googleapis.com/v1beta",
    chatModel: normalizeGeminiModel(
      Deno.env.get("GEMINI_CHAT_MODEL") ?? Deno.env.get("AI_CHAT_MODEL"),
      "gemini-flash-latest",
    ),
    assessModel: normalizeGeminiModel(
      Deno.env.get("GEMINI_ASSESS_MODEL") ?? Deno.env.get("AI_ASSESS_MODEL") ?? Deno.env.get("GEMINI_CHAT_MODEL") ?? Deno.env.get("AI_CHAT_MODEL"),
      "gemini-flash-latest",
    ),
  };
};

export const buildGeminiContents = (messages: ChatMessage[]): GeminiContent[] => {
  const filtered = messages.filter((message) => message.role !== "system");
  const firstUserIndex = filtered.findIndex(
    (message) => message.role === "user",
  );
  const normalized = firstUserIndex >= 0 ? filtered.slice(firstUserIndex) : filtered;

  return normalized.map((message) => ({
    role: message.role === "assistant" || message.role === "model" ? "model" : "user",
    parts: [{ text: message.content }],
  }));
};

export const extractGeminiText = (payload: unknown): string => {
  const parts = (payload as { candidates?: Array<{ content?: { parts?: GeminiPart[] } }> })?.candidates?.[0]?.content?.parts ?? [];
  return parts
    .map((part) => part.text ?? "")
    .join("");
};

export const extractGeminiFunctionArgs = <T>(payload: unknown): T | null => {
  const parts = (payload as { candidates?: Array<{ content?: { parts?: GeminiPart[] } }> })?.candidates?.[0]?.content?.parts ?? [];
  const call = parts.find((part) => part.functionCall)?.functionCall;
  return (call?.args as T | undefined) ?? null;
};

export const callAI = async (body: GeminiRequest, options?: { stream?: boolean }) => {
  const { apiKey, baseUrl } = getAIConfig();
  const method = options?.stream ? "streamGenerateContent?alt=sse" : "generateContent";

  const requestBody: Record<string, unknown> = {
    contents: body.contents,
  };

  if (body.systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: body.systemInstruction }],
    };
  }
  if (body.tools?.length) requestBody.tools = body.tools;
  if (body.toolConfig) requestBody.toolConfig = body.toolConfig;
  if (body.generationConfig) requestBody.generationConfig = body.generationConfig;

  const modelsToTry = [body.model, ...GEMINI_MODEL_FALLBACKS].filter(
    (model, index, all) => !!model && all.indexOf(model) === index,
  );

  let lastResponse: Response | null = null;

  for (const model of modelsToTry) {
    const response = await fetch(`${baseUrl}/models/${model}:${method}`, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (response.ok) {
      return response;
    }

    lastResponse = response;
  }

  if (lastResponse) {
    return lastResponse;
  }

  throw new Error("No Gemini models were available to try.");
};

export const listGeminiModels = async () => {
  const { apiKey, baseUrl } = getAIConfig();
  return fetch(`${baseUrl}/models?pageSize=100`, {
    headers: {
      "x-goog-api-key": apiKey,
    },
  });
};

export const jsonError = (error: string, status = 500) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
