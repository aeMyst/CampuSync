import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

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
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[500px]">
        <div className="mb-8 flex justify-center">
          <img
            src={campusyncLogo}
            alt="CampuSync"
            className="h-24"
          />
        </div>

        <Card className="w-full rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
          <CardContent className="flex flex-col items-center gap-5 px-8 py-10 text-center">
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
                <h2 className="text-2xl font-extrabold text-red-600">Request Denied</h2>
                <p className="text-sm text-muted-foreground">Your university request has been denied. Check your email for more information about this decision.</p>
                {data.denyReason && (
                  <div className="w-full rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <strong>Reason:</strong> {data.denyReason}
                  </div>
                )}
                <Button
                  className="h-12 w-full bg-red-600 font-bold text-white hover:bg-red-700"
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
                <h2 className="text-2xl font-extrabold text-university-accent">Request Pending</h2>
                <p className="text-sm text-muted-foreground">Our team is looking into your request, please wait until your request has been approved.</p>
                <p className="text-xs text-muted-foreground">You will receive an email once your request has been reviewed.</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
