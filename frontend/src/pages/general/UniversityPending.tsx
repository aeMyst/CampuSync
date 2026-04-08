import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import { PUBLIC_CONTENT_CARD_CLASS, PublicPageBackground } from "@/components/general/campusyncPublic";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { getMyUniversityRequest } from "@/api/university/universityApi";

import campusyncLogo from "@/assets/campusync-logo.svg";

export default function UniversityPending() {
  const { logout } = useAuth();
  // Fetch the current user’s university request on load so the page reflects
  // the latest admin decision without requiring a manual refresh.
  const { data, isLoading } = useQuery({
    queryKey: ["university", "my-request"],
    queryFn: getMyUniversityRequest,
    refetchInterval: 10_000,
  });

  useEffect(() => {
    if (data?.approvalStatus === "APPROVED") {
      window.location.assign("/student/following");
    }
  }, [data?.approvalStatus]);

  return (
    <PublicPageBackground>
      <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center px-4 py-12 sm:px-6">
        <div className="mb-10 flex flex-col items-center gap-4 text-center">
          <img
            src={campusyncLogo}
            alt="CampuSync"
            className="h-28 w-auto sm:h-36"
          />
        </div>

        <Card className={`w-full ${PUBLIC_CONTENT_CARD_CLASS}`}>
          <CardContent className="flex flex-col items-center gap-5 px-6 py-10 text-center sm:px-8">
            {isLoading ? (
              <Loader2 className="h-8 w-8 animate-spin text-university-accent" />
            ) : data?.approvalStatus === "DENIED" ? (
              <>
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                  <svg
                    className="h-8 w-8 text-red-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
                <h1 className="text-2xl font-bold text-red-600">Request Denied</h1>
                <p className="text-sm text-muted-foreground">
                  Your university request has been denied. Check your email for more information about this decision.
                </p>
                {data.denyReason && (
                  <div className="w-full rounded-lg border border-red-200 bg-red-50 p-3 text-left text-sm text-red-700">
                    <strong>Reason:</strong> {data.denyReason}
                  </div>
                )}
                <Button
                  className="h-11 w-full rounded-lg bg-red-600 font-medium text-white hover:bg-red-700"
                  onClick={logout}
                >
                  Submit a New Request
                </Button>
              </>
            ) : (
              <>
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-pending-subtle">
                  <svg
                    className="h-8 w-8 text-pending-fg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h1 className="bg-gradient-to-r from-university-accent to-[#c94a47] bg-clip-text text-2xl font-bold text-transparent">
                  Request Pending
                </h1>
                <p className="text-sm text-muted-foreground">
                Our team is looking into your request, please wait until your request has been approved.
                </p>
                <p className="text-xs text-muted-foreground">You will receive an email once your request has been reviewed.</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </PublicPageBackground>
  );
}
