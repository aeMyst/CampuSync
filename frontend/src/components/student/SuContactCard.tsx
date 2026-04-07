import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { SuResponse } from "@/api/su/suApi";
import {
  BookOpen,
  CircleHelp,
  ExternalLink,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
} from "lucide-react";

interface SuContactCardProps {
  su: SuResponse | null | undefined;
  isLoading?: boolean;
}

interface ContactRow {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
}

function buildContactRows(su: SuResponse): ContactRow[] {
  const rows: ContactRow[] = [];

  if (su.primaryEmail) {
    rows.push({
      icon: <Mail className="h-4 w-4 shrink-0" />,
      label: "Primary Email",
      value: su.primaryEmail,
      href: `mailto:${su.primaryEmail}`,
    });
  }
  if (su.contactEmail) {
    rows.push({
      icon: <Mail className="h-4 w-4 shrink-0" />,
      label: "Contact Email",
      value: su.contactEmail,
      href: `mailto:${su.contactEmail}`,
    });
  }
  if (su.instagramUrl) {
    rows.push({
      icon: <Instagram className="h-4 w-4 shrink-0" />,
      label: "Instagram",
      value: su.instagramUrl,
      href: su.instagramUrl,
    });
  }
  if (su.linkedinUrl) {
    rows.push({
      icon: <Linkedin className="h-4 w-4 shrink-0" />,
      label: "LinkedIn",
      value: su.linkedinUrl,
      href: su.linkedinUrl,
    });
  }
  if (su.discordUrl) {
    rows.push({
      icon: <MessageCircle className="h-4 w-4 shrink-0" />,
      label: "Discord",
      value: su.discordUrl,
      href: su.discordUrl,
    });
  }
  if (su.externalUrl) {
    rows.push({
      icon: <Globe className="h-4 w-4 shrink-0" />,
      label: "Website",
      value: su.externalUrl,
      href: su.externalUrl,
    });
  }

  return rows;
}

export default function SuContactCard({ su, isLoading }: SuContactCardProps) {
  const contactRows = su ? buildContactRows(su) : [];
  const hasContactInfo = contactRows.length > 0;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center justify-center h-7 w-7 rounded-full text-university-accent hover:bg-university-accent/10 transition-colors shrink-0"
          aria-label="Help — Announcements & Contact Info"
        >
          <CircleHelp className="h-5 w-5" />
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-university-accent flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            About Announcements
          </DialogTitle>
        </DialogHeader>

        {/* What announcements are */}
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Announcements are official notices published by your university's Student Union.
            They may include important campus updates, event reminders, policy changes, and
            time-sensitive information relevant to your university community.
          </p>

          {/* Divider */}
          <div className="border-t border-border" />

          {/* SU Contact Info */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-university-accent uppercase tracking-wide">
              {su?.name ?? "Student Union"} — Contact Info
            </h3>

            {isLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded bg-muted animate-pulse shrink-0" />
                    <div className="h-4 flex-1 rounded bg-muted animate-pulse" />
                  </div>
                ))}
              </div>
            ) : !hasContactInfo ? (
              <p className="text-sm text-muted-foreground italic">
                No contact information has been set by the Student Union yet.
              </p>
            ) : (
              <div className="space-y-2">
                {contactRows.map((row) => (
                  <a
                    key={row.label}
                    href={row.href}
                    target={row.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={row.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    className="flex items-center gap-3 group rounded-lg px-3 py-2 hover:bg-university-accent/8 transition-colors"
                  >
                    <span className="text-university-accent">{row.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-muted-foreground leading-none mb-0.5">
                        {row.label}
                      </p>
                      <p className="text-sm text-foreground truncate group-hover:text-university-accent transition-colors">
                        {row.value}
                      </p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0 group-hover:text-university-accent transition-colors" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
