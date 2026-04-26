import { describe, expect, it } from "vitest";
import { canAccessRole, checkAuth, getUserRole, redirectUser, shouldShowOnboarding } from "@/lib/authFlow";

describe("authFlow", () => {
  it("requires a real session to pass auth", () => {
    expect(checkAuth(null)).toBe(false);
    expect(checkAuth({ user: { id: "user-1" } } as never)).toBe(true);
  });

  it("routes mentors to mentor dashboard", () => {
    expect(getUserRole({ role: "mentor" })).toBe("mentor");
    expect(canAccessRole({ role: "mentor" }, ["mentor"])).toBe(true);
    expect(canAccessRole({ role: "mentor" }, ["user"])).toBe(false);
    expect(redirectUser({ role: "mentor", onboarding_complete: false, interests: [] })).toBe("/mentor-dashboard");
  });

  it("sends new users to onboarding until interests exist", () => {
    expect(shouldShowOnboarding({ role: "user", onboarding_complete: false, interests: [] }, true)).toBe(true);
    expect(shouldShowOnboarding({ role: "user", onboarding_complete: true, interests: [] }, true)).toBe(true);
    expect(shouldShowOnboarding({ role: "user", onboarding_complete: false, interests: [] }, false)).toBe(false);
    expect(redirectUser({ role: "user", onboarding_complete: false, interests: [] }, true)).toBe("/onboarding/interests");
    expect(redirectUser({ role: "user", onboarding_complete: true, interests: [] }, false)).toBe("/dashboard");
    expect(redirectUser({ role: "user", onboarding_complete: true, interests: ["Coding"] }, false)).toBe("/dashboard");
  });
});
