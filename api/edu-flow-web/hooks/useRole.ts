import { useAuthStore } from "@/store/auth.store";

export function useRole() {
  const user = useAuthStore((state) => state.user);

  return {
    isSuperAdmin: user?.role === "SUPER_ADMIN",

    isOwner: user?.role === "OWNER",

    isAdmin:
      user?.role === "ADMIN" ||
      user?.role === "SUPER_ADMIN" ||
      user?.role === "OWNER",

    isTeacher: user?.role === "TEACHER",

    isAccountant: user?.role === "ACCOUNTANT",
  };
}