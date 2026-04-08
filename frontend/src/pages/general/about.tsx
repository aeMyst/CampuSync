import { Link, useNavigate } from "react-router-dom";

import campusyncLogo from "@/assets/campusync-logo.svg";
import { BackNavButton } from "@/components/common/GlassNavButton";
import {
  marketingNavButtonClassName,
  PUBLIC_CONTENT_CARD_CLASS,
  PublicPageBackground,
} from "@/components/general/campusyncPublic";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const sections = [
  {
    title: "Who we are",
    body: "CampuSync is built by students, for students. As university students ourselves, we've experienced how overwhelming it can be to keep up with everything happening on campus-between classes, work, and personal commitments. We created CampuSync to make campus life feel more connected, organized, and accessible for everyone.",
  },
  {
    title: "What we do",
    body: "CampuSync brings all campus events, clubs, and activities into one centralized platform. Instead of jumping between Instagram, Discord, and other platforms, you can discover everything in one place. Our goal is to make it easier to find opportunities, stay informed, and get involved without the stress of managing multiple sources.",
  },
  {
    title: "When we help",
    body: "We're here for your everyday moments-whether you're planning your week, looking for something to do between classes, or trying to stay involved without overcommitting. CampuSync helps you quickly see what fits into your schedule so you can make the most of your time on campus.",
  },
  {
    title: "Where we operate",
    body: "CampuSync is designed for university communities and is built to grow across campuses. We start with verified schools to ensure a trusted environment, and we expand as more universities join and students become part of the platform.",
  },
  {
    title: "Why we exist",
    body: "There are so many opportunities on campus, but they're often hard to find and even harder to fit into a busy schedule. We believe getting involved shouldn't feel complicated. CampuSync exists to simplify that experience-helping students discover events they actually have time for, and helping clubs reach the right audience in a more meaningful way.",
  },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <PublicPageBackground>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-4xl flex-col px-5 py-6 sm:px-8">
        <header className="mb-6 flex shrink-0 flex-col gap-6 sm:flex-row sm:items-start sm:justify-between md:mb-8">
          <div className="flex flex-col gap-4">
            <Link to="/" className="inline-block w-fit transition-transform duration-300 hover:scale-[1.02]">
              <img
                src={campusyncLogo}
                alt="Campusync"
                className="h-20 w-auto sm:h-24 md:h-28"
              />
            </Link>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              variant="outline"
              className={cn(marketingNavButtonClassName, "border-university-accent/60 bg-university-accent/10")}
            >
              <Link to="/about" aria-current="page">
                About Us
              </Link>
            </Button>
            <Button asChild variant="outline" className={marketingNavButtonClassName}>
              <Link to="/faq">FAQ</Link>
            </Button>
          </div>
        </header>

        <main className="flex flex-1 flex-col pb-4">
        <h1 className="mb-6 w-full bg-gradient-to-r from-university-accent via-[#e85d5a] to-[#c94a47] bg-clip-text text-center text-3xl font-bold tracking-tight text-transparent sm:mb-8 sm:text-4xl">
          About Us
        </h1>

        <div className={cn(PUBLIC_CONTENT_CARD_CLASS, "w-full p-6 sm:p-8 md:p-10 shadow-[0_0_30px_rgba(239,111,108,0.5)]")}>
          <div className="space-y-8 sm:space-y-10">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-semibold text-university-accent">{section.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85 sm:text-base">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
        </main>

        <div className="flex shrink-0 justify-center pb-6 pt-4">
          <BackNavButton onClick={() => navigate("/")} />
        </div>
      </div>
    </PublicPageBackground>
  );
}
