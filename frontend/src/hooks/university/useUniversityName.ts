import { useQuery } from "@tanstack/react-query";

import { getApprovedUniversities } from "@/api/university/universityApi";
import { useAuth } from "@/context/AuthContext";

function domainFromEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at === -1) return "";
  return email.slice(at + 1).trim().toLowerCase();
}

// get the user's university name from their email domain
export function useUniversityName(): string | null {
  const { user } = useAuth();
  const domain = user?.email ? domainFromEmail(user.email) : "";

  const { data, isPending } = useQuery({
    queryKey: ["universities", "approved"],
    queryFn: getApprovedUniversities,
    enabled: Boolean(domain),
    staleTime: 5 * 60_000,
  });

  if (!domain) return null;
  if (isPending) return null;

  const match = data?.find((u) => u.emailDomain.toLowerCase() === domain);
  return match?.universityName ?? null;
}
