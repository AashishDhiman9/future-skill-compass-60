import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

export interface Recommendation {
  summary: string;
  top_skills: { name: string; priority: "High" | "Medium" | "Low"; reason: string; first_step: string }[];
  careers: { title: string; match_pct: number; why: string }[];
}

interface UserProfile {
  name: string;
  email: string;
  class: string;
  stream: string;
  interests: string[];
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

  const loadProfile = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("name,email,class,stream,interests,onboarding_complete")
      .select("name,email,class,stream,interests,onboarding_complete,skill_scores,recommendations,assessment_complete")
      .eq("user_id", userId)
      .maybeSingle();
    if (data) {
      setState((s) => ({
        ...s,
        profile: {
          name: data.name ?? "",
          email: data.email ?? "",
          class: data.class ?? "",
          stream: data.stream ?? "",
          interests: data.interests ?? [],
          onboarding_complete: data.onboarding_complete ?? false,
          skill_scores: (data.skill_scores as Record<string, number>) ?? {},
          recommendations: (data.recommendations as unknown as Recommendation | null) ?? null,
          assessment_complete: data.assessment_complete ?? false,
        },
      }));
    }
  };

  useEffect(() => {
    // Set up listener FIRST
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((s) => ({ ...s, session, user: session?.user ?? null, authLoading: false }));
      if (session?.user) {
        // Defer Supabase calls to avoid deadlock
        setTimeout(() => loadProfile(session.user.id), 0);
      } else {
        setState((s) => ({ ...s, profile: null }));
      }
    });

    // Then check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setState((s) => ({ ...s, session, user: session?.user ?? null, authLoading: false }));
      if (session?.user) loadProfile(session.user.id);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    setState((s) => ({ ...s, profile: null, session: null, user: null }));
  };

  const refreshProfile = async () => {
    if (state.user) await loadProfile(state.user.id);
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
