import { Link, useNavigate } from "react-router-dom";

import campusyncLogo from "@/assets/campusync-logo.svg";
import { BackNavButton } from "@/components/common/GlassNavButton";
import {
    marketingNavButtonClassName,
    PUBLIC_CONTENT_CARD_CLASS,
    PublicPageBackground,
} from "@/components/general/campusyncPublic";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const faqItems = [
  {
    value: "item-1",
    question: "What is CampuSync used for?",
    answer:
      "CampuSync is a centralized platform where students can discover, plan, and engage with campus events. It combines all club activities into one calendar and personalizes them based on your schedule.",
  },
  {
    value: "item-2",
    question: "Who can use CampuSync?",
    answer:
      "CampuSync is designed for verified university students, club executives and members, student governing bodies (e.g., student unions), and platform administrators. Access is tied to verified school accounts to ensure authenticity and security.",
  },
  {
    value: "item-3",
    question: "Can I follow clubs I am interested in?",
    answer:
      "Yes. You can follow clubs directly from the explore page, and their events will automatically appear in your personalized calendar and feed.",
  },
  {
    value: "item-4",
    question: "Does CampuSync work with my personal schedule?",
    answer:
      "Yes. You can upload your own calendar, and CampuSync will highlight events that do not conflict with your availability, making planning much easier.",
  },
  {
    value: "item-5",
    question: "Can clubs manage their own pages?",
    answer:
      "Yes. Authorized club executives can create and manage events, post updates and announcements, assign roles to other members, and view engagement analytics.",
  },
  {
    value: "item-6",
    question: "Can I see all campus events in one place?",
    answer:
      "Yes. CampuSync provides a global campus calendar that shows all upcoming club events, helping you explore everything happening on campus at a glance.",
  },
  {
    value: "item-8",
    question: "Can I register if my university is not listed?",
    answer:
      "You can request to add your university. Once approved by administrators, students from that institution will be able to register and use the platform.",
  },
  {
    value: "item-9",
    question: "Is CampuSync available on mobile?",
    answer:
      "Yes. CampuSync is fully responsive and works on both desktop and mobile devices, so you can access it anytime, anywhere.",
  },
];

export default function FAQ() {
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
            <Button asChild variant="outline" className={marketingNavButtonClassName}>
              <Link to="/about">About Us</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className={cn(marketingNavButtonClassName, "border-university-accent/60 bg-university-accent/10")}
            >
              <Link to="/faq" aria-current="page">
                FAQ
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex flex-1 flex-col pb-4">
        <h1 className="mb-6 w-full bg-gradient-to-r from-university-accent via-[#e85d5a] to-[#c94a47] bg-clip-text text-center text-3xl font-bold tracking-tight text-transparent sm:mb-8 sm:text-4xl">
          FAQ
        </h1>

        <div className={cn(PUBLIC_CONTENT_CARD_CLASS, "w-full p-6 sm:p-8 md:p-10 shadow-[0_0_30px_rgba(239,111,108,0.5)]")}>
          <Accordion type="single" collapsible defaultValue="item-1" className="space-y-2">
            {faqItems.map((item) => (
              <AccordionItem
                key={item.value}
                value={item.value}
                className="rounded-xl border border-university-accent/15 bg-white/60 px-4 shadow-sm transition-shadow data-[state=open]:border-university-accent/30 data-[state=open]:shadow-md"
              >
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline sm:text-base">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-foreground/80">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        </main>

        <div className="flex shrink-0 justify-center pb-6 pt-4">
          <BackNavButton onClick={() => navigate("/")} />
        </div>
      </div>
    </PublicPageBackground>
  );
}
