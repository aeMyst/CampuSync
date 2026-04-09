import type { ReactNode } from "react";
import { BookOpen, Info } from "lucide-react";
import { Link } from "react-router-dom";

import campusyncLogo from "@/assets/campusync-logo.svg";
import { Button } from "@/components/ui/button";

export const CAMPUSYNC_TAGLINE =
  "Stay connected, explore events, and make the most of your campus experience.";

// plain white backdrop
export function PublicPageBackground({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-white text-foreground antialiased">
      {children}
    </div>
  );
}

export const generalFieldClassName =
  "h-11 border border-border bg-white/90 focus-visible:border-university-accent focus-visible:ring-2 focus-visible:ring-university-accent/25 shadow-sm";

export const marketingNavButtonClassName =
  "group h-12 rounded-xl border-2 border-university-accent/35 bg-white/90 px-5 text-base font-semibold text-university-accent shadow-md shadow-university-accent/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-university-accent/60 hover:bg-white hover:shadow-lg hover:shadow-university-accent/20 active:translate-y-0 active:scale-[0.99]";

// coral glow on all sides of rounded panels with no directional bottom/right bias
// stack a few same-offset blurs for a soft halo like the landing hero
export const PUBLIC_CORAL_OUTER_GLOW =
  "shadow-[0_0_52px_rgba(239,111,108,0.52),0_0_100px_rgba(239,111,108,0.28),0_0_140px_rgba(239,111,108,0.14)]";

// landing hero CTAs, intentionally narrow and not full-width
export const publicPrimaryCtaClassName =
  "group relative h-11 w-auto min-w-[132px] max-w-[200px] overflow-hidden rounded-xl bg-gradient-to-b from-[#f59996] via-university-accent to-[#d85a57] px-7 text-sm font-semibold text-white shadow-lg shadow-university-accent/35 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-university-accent/45 active:translate-y-0 active:scale-[0.98] sm:h-12 sm:min-w-[148px] sm:px-8 sm:text-base";

export const publicOutlineCtaClassName =
  "group h-11 w-auto min-w-[132px] max-w-[200px] rounded-xl border-2 border-university-accent/50 bg-white/95 px-7 text-sm font-semibold text-university-accent shadow-md shadow-university-accent/15 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-university-accent hover:bg-white hover:shadow-lg hover:shadow-university-accent/25 active:translate-y-0 active:scale-[0.98] sm:h-12 sm:min-w-[148px] sm:px-8 sm:text-base";

// grid shell without outer glow (use when applying a dynamic accent)
export const AUTH_SPLIT_SHELL_BASE_CLASS =
  "grid w-full max-w-[1120px] overflow-hidden rounded-[28px] border-[10px] border-white/60 bg-white/25 backdrop-blur-2xl ring-1 ring-white/35 md:grid-cols-2 md:min-h-[min(752px,calc(100dvh-7rem))]";

// outer glass card for brand and form with shared desktop min-height across auth and university flows
export const AUTH_SPLIT_SHELL_CLASS = `${AUTH_SPLIT_SHELL_BASE_CLASS} ${PUBLIC_CORAL_OUTER_GLOW}`;

// solid coral brand column
export const AUTH_SPLIT_BRAND_CLASS =
  "relative flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-[16px] bg-university-accent px-8 py-10 md:h-full md:min-h-0";

// form column padding where the glass panel sits inside
// full height on md so content stays centered vertically
export const AUTH_SPLIT_FORM_CLASS =
  "flex min-h-0 flex-col items-stretch justify-center overflow-visible px-4 py-5 sm:px-5 sm:py-6 md:h-full md:px-7 md:py-5";

// inner glass panel without accent tinted shadow (for register theming)
export const AUTH_FORM_GLASS_INNER_BASE_CLASS =
  "flex w-full flex-col justify-center rounded-2xl border border-white/60 bg-white/55 p-5 backdrop-blur-xl sm:p-6 md:my-[7px] md:h-[calc(100%-14px)] md:p-7";

// inner panel around headings and form
export const AUTH_FORM_GLASS_INNER_CLASS =
  `${AUTH_FORM_GLASS_INNER_BASE_CLASS} shadow-[inset_0_1px_0_0_rgba(255,255,255,0.75),0_0_40px_rgba(239,111,108,0.18)]`;

// step chip on coral for university request, glass panel over solid brand color
export const AUTH_UNIVERSITY_STEP_GLASS_CLASS =
  "max-w-[260px] rounded-xl border border-white/40 bg-white/20 px-4 py-3 text-center shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45)] backdrop-blur-lg";

// logo size inside auth split left column
export const AUTH_PANEL_LOGO_CLASS =
  "h-28 w-auto max-w-[min(100%,240px)] sm:h-32 md:h-36 sm:max-w-[260px]";

// slightly larger logo used only for login, register, forgot password, and university request
export const AUTH_PANEL_LOGO_CLASS_PROMINENT =
  "h-32 w-auto max-w-[min(100%,270px)] sm:h-36 sm:max-w-[290px] md:h-40 md:max-w-[300px]";

export const publicFormPrimaryButtonClassName =
  "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#f59996] to-university-accent font-semibold text-white shadow-md shadow-university-accent/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-university-accent/35 active:translate-y-0 active:scale-[0.99] disabled:translate-y-0 disabled:shadow-none";

export const publicFormSecondaryButtonClassName =
  "h-11 w-full rounded-xl border-2 border-university-accent/40 bg-white/90 font-semibold text-university-accent shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-university-accent hover:bg-[#fff8f7] hover:shadow-md active:scale-[0.99]";

export function MarketingTopNav() {
  return (
    <div className="flex shrink-0 justify-end gap-3">
      <Button asChild variant="outline" className={marketingNavButtonClassName}>
        <Link to="/about" className="flex items-center gap-2">
          <BookOpen
            className="h-6 w-6 shrink-0 text-university-accent transition-transform duration-300 group-hover:scale-110"
            strokeWidth={2}
            aria-hidden
          />
          About Us
        </Link>
      </Button>
      <Button asChild variant="outline" className={marketingNavButtonClassName}>
        <Link to="/faq" className="flex items-center gap-2">
          <Info
            className="h-6 w-6 shrink-0 text-university-accent transition-transform duration-300 group-hover:scale-110"
            strokeWidth={2}
            aria-hidden
          />
          FAQ
        </Link>
      </Button>
    </div>
  );
}

type CampusyncBrandBlockProps = {
  align?: "center" | "start";
  extra?: ReactNode;
  logoClassName?: string;
  // slogan copy used only on the main landing page
  showTagline?: boolean;
  // default is marketing on light, onGradient is auth left column, onCoral is landing hero on red panel
  tone?: "default" | "onGradient" | "onCoral";
};

const defaultLogoClass =
  "h-32 w-auto max-w-[min(100%,320px)] sm:h-40 md:h-44";

export function CampusyncBrandBlock({
  align = "start",
  extra,
  logoClassName = defaultLogoClass,
  showTagline = false,
  tone = "default",
}: CampusyncBrandBlockProps) {
  const alignClass =
    align === "center"
      ? "items-center text-center"
      : "items-center text-center md:items-start md:text-left";

  const logoLinkClass =
    "inline-block transition-transform duration-300 ease-out hover:scale-[1.03]";

  return (
    <div className={`flex flex-col gap-5 ${alignClass}`}>
      <div className="flex flex-col gap-4">
        <Link to="/" className={logoLinkClass}>
          <img src={campusyncLogo} alt="Campusync" className={logoClassName} />
        </Link>
      </div>
      {showTagline ? (
        tone === "onCoral" ? (
          <p className="max-w-2xl text-balance text-lg italic leading-relaxed text-white/95 sm:text-xl md:text-2xl md:leading-snug">
            {CAMPUSYNC_TAGLINE}
          </p>
        ) : (
          <p className="max-w-lg text-balance text-base leading-relaxed text-foreground/88 sm:text-lg">
            <span className="font-semibold text-university-accent">Campusync</span>
            <span className="text-foreground/80"> — {CAMPUSYNC_TAGLINE}</span>
          </p>
        )
      ) : null}
      {extra}
    </div>
  );
}

// card surface with warm gradient and even coral halo
export const PUBLIC_CONTENT_CARD_CLASS =
  "rounded-2xl border border-university-accent/20 bg-gradient-to-br from-card from-35% via-white to-[#fff3f2] ring-1 ring-university-accent/10 " +
  PUBLIC_CORAL_OUTER_GLOW;
