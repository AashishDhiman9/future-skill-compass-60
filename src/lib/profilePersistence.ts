import type { Recommendation } from "@/context/AppContext";

const PROFILE_CACHE_KEY = "skillforge:profile-cache";

type PersistedProfile = {
  email?: string;
  interests?: string[];
  onboarding_complete?: boolean;
  skill_scores?: Record<string, number>;
  recommendations?: Recommendation | null;
  assessment_complete?: boolean;
};

type ProfileCache = Record<string, PersistedProfile>;

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const normalizeEmail = (email?: string | null) => email?.trim().toLowerCase() ?? "";

const readCache = (): ProfileCache => {
  if (!canUseStorage()) {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as ProfileCache) : {};
  } catch {
    return {};
  }
};

const writeCache = (cache: ProfileCache) => {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
};

const getKeys = (userId?: string | null, email?: string | null) => {
  const keys: string[] = [];
  if (userId) {
    keys.push(`user:${userId}`);
  }

  const normalizedEmail = normalizeEmail(email);
  if (normalizedEmail) {
    keys.push(`email:${normalizedEmail}`);
  }

  return keys;
};

export const getPersistedProfile = (userId?: string | null, email?: string | null) => {
  const cache = readCache();
  const keys = getKeys(userId, email);

  return keys.reduce<PersistedProfile | null>((merged, key) => {
    const entry = cache[key];
    if (!entry) {
      return merged;
    }

    return { ...(merged ?? {}), ...entry };
  }, null);
};

export const persistProfileData = (
  params: {
    userId?: string | null;
    email?: string | null;
  },
  data: PersistedProfile,
) => {
  const cache = readCache();
  const keys = getKeys(params.userId, params.email);

  for (const key of keys) {
    cache[key] = {
      ...(cache[key] ?? {}),
      ...data,
      email: normalizeEmail(params.email) || cache[key]?.email,
    };
  }

  writeCache(cache);
};

export const clearPersistedProfile = (userId?: string | null, email?: string | null) => {
  const cache = readCache();
  const keys = getKeys(userId, email);

  for (const key of keys) {
    delete cache[key];
  }

  writeCache(cache);
};
