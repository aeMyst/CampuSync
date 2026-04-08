import { Loader2 } from "lucide-react";
import { Link, Navigate } from "react-router-dom";

import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { AUTH_TOKEN_STORAGE_KEY } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

import campusyncLogo from "../../assets/campusync-logo.svg";
import userIcon from "../../assets/user.svg";
import registerIcon from "../../assets/person_check.svg";
import faqIcon from "../../assets/info.svg";
import aboutIcon from "../../assets/book_open.svg";

export default function Landing() {
    const { isLoading } = useAuth();

    // If there is a stored session, go straight into the app; ProtectedRoute shows loading until /users/me completes
    // Waiting only for `user` here allowed the marketing page to flash after reopening a tab when hydration lagged
    if (typeof window !== "undefined" && localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)) {
        return <Navigate to="/student/following" replace />;
    }

    if (isLoading) {
        return (
            <div
                className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-university-accent"
                role="status"
                aria-live="polite"
            >
                <Loader2 className="h-10 w-10 animate-spin" aria-hidden />
                <p className="text-sm font-medium text-muted-foreground">Loading…</p>
            </div>
        );
    }

    return (
        <div className="mx-auto flex min-h-[92vh] w-full max-w-[1500px] flex-col rounded-[18px] p-4 sm:p-6">

            {/* FAQ & About Us */}
            <div className="flex justify-end gap-4">

                <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-xl border-2 border-university-accent bg-white px-7 text-university-accent font-bold hover:bg-[#fff5f5]"
                >
                    <Link to="/about" className="flex items-center gap-2">
                        <img src={aboutIcon} alt="About icon" className="h-7 w-7" />
                        About Us
                    </Link>
                </Button>

                <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-xl border-2 border-university-accent bg-white px-7 text-university-accent font-bold hover:bg-[#fff5f5]"
                >
                    <Link to="/faq" className="flex items-center gap-2">
                        <img src={faqIcon} alt="FAQ icon" className="h-7 w-7" />
                        FAQ
                    </Link>
                </Button>

            </div>

            <div className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-[1250px] rounded-[30px] bg-university-accent px-6 py-10 sm:px-10 sm:py-14">

                    <div className="mx-auto flex max-w-[850px] flex-col items-center text-center">

                        {/* Logo */}
                        <div className="mb-8 flex justify-center">
                            <img
                                src={campusyncLogo}
                                alt="Campusync Logo"
                                className="h-38 sm:h-48 md:h-62"
                            />
                        </div>

                        {/* Tagline */}
                        <p className="mb-5 max-w-[650px] font-bold italic leading-relaxed text-white sm:text-2xl">
                            Stay connected, explore events, and make the most of your campus
                            experience.
                        </p>

                        {/* CTA Card */}
                        <Card className="w-full max-w-[750px] rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
                            <CardContent className="px-6 py-7 sm:px-8">

                                <h2 className="mb-6 text-center text-2xl font-extrabold text-university-accent sm:text-3xl">
                                    Begin your journey now!
                                </h2>

                                <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">

                                    {/* Login Button */}
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="h-12 w-full max-w-[250px] rounded-xl border-2 border-university-accent bg-white text-university-accent font-bold hover:bg-[#fff5f5]"
                                    >
                                        <Link to="/login" className="flex items-center gap-2">
                                            <img src={userIcon} alt="Login icon" className="h-7 w-7" />
                                            Login
                                        </Link>
                                    </Button>

                                    {/* Register Button */}
                                    <Button
                                        asChild
                                        className="h-12 w-full max-w-[250px] rounded-xl border-2 border-[#e5b06c] bg-[#e5b06c] text-white font-bold hover:bg-[#d9a55f]"
                                    >
                                        <Link to="/register" className="flex items-center gap-2">
                                            <img src={registerIcon} alt="Register icon" className="h-7 w-7" />
                                            Register
                                        </Link>
                                    </Button>

                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}