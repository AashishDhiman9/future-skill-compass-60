import type { User } from "@supabase/supabase-js";

export const ADMIN_EMAIL = "aashishdhiman2021@gmail.com";

export const isAdminEmail = (email?: string | null) =>
  (email ?? "").trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();

export const isAdminUser = (user?: User | null) => isAdminEmail(user?.email);
