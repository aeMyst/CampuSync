import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "../../components/ui/accordion";
import campusyncLogo from "../../assets/campusync-logo.svg";

const faqItems = [
    {
        value: "item-1",
        question: "What is this app used for?",
        answer:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        value: "item-2",
        question: "Who can use CampuSync?",
        answer:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        value: "item-3",
        question: "Can I follow clubs I am interested in?",
        answer:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        value: "item-4",
        question: "Can clubs manage their own pages?",
        answer:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        value: "item-5",
        question: "Does the app support personal calendars?",
        answer:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        value: "item-6",
        question: "Can I register if my university is not listed?",
        answer:
            "Yes. The registration page can provide a request option so users can suggest adding their university.",
    },
];

// TODO: make this look better someone pls:)
export default function FAQ() {
    return (
        <div className="min-h-screen bg-university-accent px-4 py-5">
            <div className="mx-auto w-full max-w-[1500px]">
                <div className="mb-10 flex items-start justify-between gap-4">
                    <Link to="/" className="block transition hover:scale-[1.02]">
                        <img
                            src={campusyncLogo}
                            alt="Campusync Logo"
                            className="h-16 sm:h-20"
                        />
                    </Link>

                    <div className="flex gap-4">
                        <Button
                            asChild
                            variant="secondary"
                            className="h-11 rounded-xl bg-white px-8 text-university-accent hover:bg-[#fff5f5]"
                        >
                            <Link to="/about">About Us</Link>
                        </Button>

                        <Button
                            asChild
                            variant="secondary"
                            className="h-11 rounded-xl bg-white px-8 text-[#ef6b67] hover:bg-[#fff5f5]"
                        >
                            <Link to="/faq">FAQ</Link>
                        </Button>
                    </div>
                </div>

                <h2 className="mb-8 text-center text-4xl font-extrabold text-white sm:text-5xl">
                    FAQ
                </h2>

                <Card className="mx-auto max-w-[1200px] rounded-[32px] border-[3px] border-[#efc47f] bg-[#f1f1f1]">
                    <CardContent className="px-6 py-8 sm:px-10">
                        <Accordion
                            type="single"
                            collapsible
                            defaultValue="item-1"
                            className="space-y-3"
                        >
                            {faqItems.map((item) => (
                                <AccordionItem
                                    key={item.value}
                                    value={item.value}
                                    className="rounded-lg border bg-[#efefef] px-4"
                                >
                                    <AccordionTrigger className="text-left font-bold text-black hover:no-underline">
                                        {item.question}
                                    </AccordionTrigger>
                                    <AccordionContent className="text-base leading-relaxed text-[#333]">
                                        {item.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}