import type { Recommendation } from "@/context/AppContext";

const ASSESSMENT_STORAGE_KEY = "skillforge:assessment-cache";

type AssessmentCache = Record<
  string,
  {
    assessment_complete: boolean;
    skill_scores: Record<string, number>;
    recommendations: Recommendation | null;
  }
>;

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const readCache = (): AssessmentCache => {
  if (!canUseStorage()) {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(ASSESSMENT_STORAGE_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as AssessmentCache) : {};
  } catch {
    return {};
  }
};

const writeCache = (cache: AssessmentCache) => {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(ASSESSMENT_STORAGE_KEY, JSON.stringify(cache));
};

export const getCachedAssessment = (userId?: string | null) => {
  if (!userId) {
    return null;
  }

  return readCache()[userId] ?? null;
};

export const cacheAssessmentResult = (
  userId: string,
  result: {
    skill_scores: Record<string, number>;
    recommendations: Recommendation | null;
    assessment_complete?: boolean;
  },
) => {
  if (!userId) {
    return;
  }

  const cache = readCache();
  cache[userId] = {
    assessment_complete: result.assessment_complete ?? true,
    skill_scores: result.skill_scores ?? {},
    recommendations: result.recommendations ?? null,
  };
  writeCache(cache);
};

export const clearCachedAssessment = (userId?: string | null) => {
  if (!userId) {
    return;
  }

  const cache = readCache();
  delete cache[userId];
  writeCache(cache);
};
