import type { Session, User } from "@supabase/supabase-js";

export type AppProfile = {
  interests?: string[] | null;
  onboarding_complete?: boolean | null;
  role?: "user" | "mentor" | null;
};

export type AppRole = NonNullable<AppProfile["role"]>;

const ONBOARDING_STORAGE_KEY = "skillforge:onboarding-pending";

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const readPendingOnboarding = (): string[] => {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
};

const writePendingOnboarding = (userIds: string[]) => {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(Array.from(new Set(userIds))));
};

export const checkAuth = (session: Session | null) => Boolean(session?.user);

export const getUserRole = (profile: AppProfile | null | undefined): AppRole => profile?.role ?? "user";

export const canAccessRole = (
  profile: AppProfile | null | undefined,
  allowedRoles?: AppRole[],
) => {
  if (!allowedRoles?.length) {
    return true;
  }

  return allowedRoles.includes(getUserRole(profile));
};

export const isFirstSignIn = (user: User | null | undefined) => {
  if (!user?.created_at || !user.last_sign_in_at) {
    return false;
  }

  const createdAt = new Date(user.created_at).getTime();
  const lastSignInAt = new Date(user.last_sign_in_at).getTime();

  if (Number.isNaN(createdAt) || Number.isNaN(lastSignInAt)) {
    return false;
  }

  return Math.abs(lastSignInAt - createdAt) < 2 * 60 * 1000;
};

export const markOnboardingPending = (userId: string) => {
  if (!userId) {
    return;
  }

  const pending = readPendingOnboarding();
  writePendingOnboarding([...pending, userId]);
};

export const clearOnboardingPending = (userId: string) => {
  if (!userId) {
    return;
  }

  const pending = readPendingOnboarding().filter((id) => id !== userId);
  writePendingOnboarding(pending);
};

export const hasOnboardingPending = (userId?: string | null) => {
  if (!userId) {
    return false;
  }

  return readPendingOnboarding().includes(userId);
};

export const shouldShowOnboarding = (
  profile: AppProfile | null | undefined,
  pendingOnboarding = false,
) => {
  if (!profile || getUserRole(profile) === "mentor") {
    return false;
  }

  return pendingOnboarding && (!profile.onboarding_complete || !profile.interests?.length);
};

export const redirectUser = (
  profile: AppProfile | null | undefined,
  pendingOnboarding = false,
) => {
  if (getUserRole(profile) === "mentor") {
    return "/mentor-dashboard";
  }

  return shouldShowOnboarding(profile, pendingOnboarding) ? "/onboarding/interests" : "/dashboard";
};
