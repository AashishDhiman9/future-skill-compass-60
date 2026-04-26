import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";
import { clearOnboardingPending, isFirstSignIn, markOnboardingPending } from "@/lib/authFlow";
import { getPersistedProfile } from "@/lib/profilePersistence";

export interface Recommendation {
  summary: string;
  top_skills: { name: string; priority: "High" | "Medium" | "Low"; reason: string; first_step: string }[];
  careers: { title: string; match_pct: number; why: string }[];
}

export interface UserProfile {
  avatar_url: string;
  name: string;
  email: string;
  class: string;
  stream: string;
  interests: string[];
  role: "user" | "mentor";
  onboarding_complete: boolean;
  skill_scores: Record<string, number>;
  recommendations: Recommendation | null;
  assessment_complete: boolean;
}

interface GoalData {
  title: string;
  targetMonths: number;
  progress: number;
}

interface AppState {
  isAuthenticated: boolean;
  authLoading: boolean;
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  assessmentScores: Record<string, number>;
  assessmentComplete: boolean;
  completedSkills: string[];
  goal: GoalData | null;
}

interface AppContextType extends AppState {
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setAssessmentScores: (scores: Record<string, number>) => void;
  completeAssessment: () => void;
  toggleSkillComplete: (skill: string) => void;
  setGoal: (goal: GoalData) => void;
  updateGoalProgress: (progress: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const mapProfile = (
  data: Partial<{
    avatar_url: string | null;
    name: string | null;
    email: string | null;
    class: string | null;
    stream: string | null;
    interests: string[] | null;
    role: "user" | "mentor" | null;
    onboarding_complete: boolean | null;
    skill_scores: Record<string, number> | null;
    recommendations: Recommendation | null;
    assessment_complete: boolean | null;
  }>
): UserProfile => ({
  avatar_url: data.avatar_url ?? "",
  name: data.name ?? "",
  email: data.email ?? "",
  class: data.class ?? "",
  stream: data.stream ?? "",
  interests: data.interests ?? [],
  role: data.role ?? "user",
  onboarding_complete: data.onboarding_complete ?? false,
  skill_scores: data.skill_scores ?? {},
  recommendations: data.recommendations ?? null,
  assessment_complete: data.assessment_complete ?? false,
});

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<Omit<AppState, "isAuthenticated">>({
    authLoading: true,
    user: null,
    session: null,
    profile: null,
    assessmentScores: {},
    assessmentComplete: false,
    completedSkills: [],
    goal: null,
  });

  const loadProfile = async (user: User) => {
    setState((s) => ({ ...s, authLoading: true }));

    const { data, error } = await supabase
      .from("profiles")
      .select("name,email,avatar_url,class,stream,interests,role,onboarding_complete,skill_scores,recommendations,assessment_complete")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Failed to load profile:", error);
    }

    let profileData = data;

    if (!profileData) {
      const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
      const fallbackProfile = {
        id: user.id,
        user_id: user.id,
        name: String(metadata.name ?? metadata.full_name ?? ""),
        email: user.email ?? "",
        class: String(metadata.class ?? ""),
        stream: String(metadata.stream ?? ""),
        role: "user" as const,
      };

      const { data: inserted, error: insertError } = await supabase
        .from("profiles")
        .upsert(fallbackProfile, { onConflict: "user_id" })
        .select("name,email,avatar_url,class,stream,interests,role,onboarding_complete,skill_scores,recommendations,assessment_complete")
        .single();

      if (insertError) {
        console.error("Failed to create missing profile:", insertError);
        profileData = {
          ...fallbackProfile,
          avatar_url: "",
          interests: [],
          onboarding_complete: false,
          skill_scores: {},
          recommendations: null,
          assessment_complete: false,
        };
      } else {
        profileData = inserted;
      }
    }

    let profile = mapProfile({
      ...profileData,
      skill_scores: (profileData?.skill_scores as Record<string, number> | null) ?? {},
      recommendations: (profileData?.recommendations as Recommendation | null) ?? null,
    });

    const persistedProfile = getPersistedProfile(user.id, user.email);
    if (persistedProfile) {
      profile = {
        ...profile,
        interests: profile.interests.length ? profile.interests : persistedProfile.interests ?? [],
        onboarding_complete: profile.onboarding_complete || !!persistedProfile.onboarding_complete,
        skill_scores:
          profile.assessment_complete || Object.keys(profile.skill_scores).length
            ? profile.skill_scores
            : persistedProfile.skill_scores ?? {},
        recommendations:
          profile.assessment_complete || profile.recommendations
            ? profile.recommendations
            : persistedProfile.recommendations ?? null,
        assessment_complete: profile.assessment_complete || !!persistedProfile.assessment_complete,
      };
    }

    if (profile.role === "mentor" || profile.onboarding_complete || profile.interests.length > 0) {
      clearOnboardingPending(user.id);
    }

    setState((s) => ({
      ...s,
      authLoading: false,
      profile,
      assessmentScores: profile.skill_scores,
      assessmentComplete: profile.assessment_complete,
    }));
  };

  useEffect(() => {
    // Set up listener FIRST
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        if (isFirstSignIn(session.user)) {
          markOnboardingPending(session.user.id);
        } else {
          clearOnboardingPending(session.user.id);
        }
      }

      setState((s) => ({ ...s, session, user: session?.user ?? null, authLoading: !!session?.user }));
      if (session?.user) {
        // Defer Supabase calls to avoid deadlock
        setTimeout(() => loadProfile(session.user), 0);
      } else {
        setState((s) => ({ ...s, profile: null }));
      }
    });

    // Then check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        if (isFirstSignIn(session.user)) {
          markOnboardingPending(session.user.id);
        } else {
          clearOnboardingPending(session.user.id);
        }
      }

      setState((s) => ({ ...s, session, user: session?.user ?? null, authLoading: !!session?.user }));
      if (session?.user) loadProfile(session.user);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setState((s) => ({ ...s, profile: null, session: null, user: null }));
  };

  const refreshProfile = async () => {
    if (state.user) await loadProfile(state.user);
  };

  const setAssessmentScores = (scores: Record<string, number>) =>
    setState((s) => ({ ...s, assessmentScores: scores }));
  const completeAssessment = () => setState((s) => ({ ...s, assessmentComplete: true }));
  const toggleSkillComplete = (skill: string) =>
    setState((s) => ({
      ...s,
      completedSkills: s.completedSkills.includes(skill)
        ? s.completedSkills.filter((sk) => sk !== skill)
        : [...s.completedSkills, skill],
    }));
  const setGoal = (goal: GoalData) => setState((s) => ({ ...s, goal }));
  const updateGoalProgress = (progress: number) =>
    setState((s) => (s.goal ? { ...s, goal: { ...s.goal, progress } } : s));

  return (
    <AppContext.Provider
      value={{
        ...state,
        isAuthenticated: !!state.session,
        logout,
        refreshProfile,
        setAssessmentScores,
        completeAssessment,
        toggleSkillComplete,
        setGoal,
        updateGoalProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
