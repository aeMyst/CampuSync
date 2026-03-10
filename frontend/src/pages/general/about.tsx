import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import campusyncLogo from "../../assets/campusync-logo.svg";

// TODO: make this look better someone pls:)
const sections = [
    {
        title: "WHO WE ARE",
        body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        title: "WHAT WE DO",
        body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        title: "WHEN WE HELP",
        body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        title: "WHERE WE OPERATE",
        body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
    {
        title: "WHY WE EXIST",
        body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    },
];

export default function About() {
    return (
        <div className="min-h-screen bg-university-accent px-4 py-5">
            <div className="mx-auto w-full items-center max-w-[1500px]">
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
                            className="h-11 rounded-xl bg-white px-8 text-university-accent hover:bg-[#fff5f5]"
                        >
                            <Link to="/faq">FAQ</Link>
                        </Button>
                    </div>
                </div>

                <h2 className="mb-8 text-center text-4xl font-extrabold text-white sm:text-5xl">
                    About Us
                </h2>

                <Card className="mx-auto max-w-[1200px] rounded-[32px] border-[3px] border-[#efc47f] bg-[#f1f1f1] shadow-none">
                    <CardContent className="space-y-8 px-6 py-8 sm:px-10">
                        {sections.map((section) => (
                            <div key={section.title}>
                                <h3 className="text-2xl font-extrabold text-black">
                                    {section.title}
                                </h3>
                                <p className="mt-1 text-lg leading-relaxed text-black">
                                    {section.body}
                                </p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}