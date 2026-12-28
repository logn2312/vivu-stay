import { selectAuth } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";

export function useAuth() {
  const { user, status } = useAppSelector(selectAuth);
  return {
    user,
    status,
    isChecking: status === "checking",
    isGuest: status === "guest" || status === "loggedOut",
  };
}
