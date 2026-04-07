import { Bell, ExternalLink } from "lucide-react";
import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAnnouncementNotifications } from "@/hooks/su/useAnnouncementNotifications";
import { useStudentAnnouncements } from "@/hooks/su/useStudentAnnouncements";
import { useAuth } from "@/context/AuthContext";
import { useRole } from "@/context/RoleContext";
import { useSuByUniversity } from "@/hooks/su/useSu";
import SuContactCard from "@/components/student/SuContactCard";

const formatAnnouncementDate = (dateTime: string) => {
  const d = new Date(dateTime);
  const hasTime =
    dateTime.includes("T") &&
    !dateTime.endsWith("T00:00") &&
    !dateTime.endsWith("T00:00:00");
  const datePart = d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (!hasTime) return datePart;
  const timePart = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} at ${timePart}`;
};

export default function Announcements() {
  const { announcements, isLoading } = useStudentAnnouncements();
  const { markAllRead } = useAnnouncementNotifications(announcements);
  const { universityId } = useAuth();
  const { canBeExec } = useRole();
  const { data: su, isLoading: suLoading } = useSuByUniversity(universityId);

  useEffect(() => {
    if (!isLoading) markAllRead();
  }, [isLoading, markAllRead]);

  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-6 space-y-4">
      <title>Announcements · CampuSync</title>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-university-accent">Announcements</h1>
        {canBeExec && (
          <SuContactCard su={su} isLoading={suLoading} />
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : announcements.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
          <Bell className="h-10 w-10 opacity-30" />
          <p className="text-sm">No announcements yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((announcement) => (
            <Card key={announcement.id} className="border-university-accent/20 shadow-none">
              <CardHeader className="pb-1">
                <CardTitle className="text-base font-semibold text-university-accent">
                  {announcement.title}
                </CardTitle>
                <p className="text-xs italic text-muted-foreground">
                  {formatAnnouncementDate(announcement.announceAt)}
                </p>
              </CardHeader>
              {(announcement.description ||
                (announcement.links && announcement.links.length > 0)) && (
                <CardContent className="pt-1 space-y-2">
                  {announcement.description && (
                    <p className="text-sm text-foreground whitespace-pre-wrap">
                      {announcement.description}
                    </p>
                  )}
                  {announcement.links && announcement.links.length > 0 && (
                    <div className="space-y-1">
                      {announcement.links.map((link, i) => (
                        <a
                          key={i}
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-university-accent hover:underline truncate"
                        >
                          <ExternalLink className="h-3 w-3 flex-shrink-0" />
                          {link}
                        </a>
                      ))}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
