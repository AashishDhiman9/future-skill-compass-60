import React, { createContext, useContext, useState, ReactNode } from "react";

interface UserProfile {
  name: string;
  email: string;
  class: string;
  stream: string;
  interests: string;
}

interface GoalData {
  title: string;
  targetMonths: number;
  progress: number;
}

interface AppState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  assessmentScores: Record<string, number>;
  assessmentComplete: boolean;
  completedSkills: string[];
  goal: GoalData | null;
}

interface AppContextType extends AppState {
  login: (user: UserProfile) => void;
  logout: () => void;
  setAssessmentScores: (scores: Record<string, number>) => void;
  completeAssessment: () => void;
  toggleSkillComplete: (skill: string) => void;
  setGoal: (goal: GoalData) => void;
  updateGoalProgress: (progress: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>({
    isAuthenticated: false,
    user: null,
    assessmentScores: {},
    assessmentComplete: false,
    completedSkills: [],
    goal: null,
  });

  const login = (user: UserProfile) => setState((s) => ({ ...s, isAuthenticated: true, user }));
  const logout = () => setState((s) => ({ ...s, isAuthenticated: false, user: null }));
  const setAssessmentScores = (scores: Record<string, number>) => setState((s) => ({ ...s, assessmentScores: scores }));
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
      value={{ ...state, login, logout, setAssessmentScores, completeAssessment, toggleSkillComplete, setGoal, updateGoalProgress }}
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
